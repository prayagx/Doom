import { Player } from './Player';
import { Audio } from './Audio';
import { ProjectileManager } from './Projectile';

enum AIState {
    IDLE,
    CHASE,
    ATTACK,
    PAIN,
    DEAD
}

export class Sprite {
    public x: number;
    public y: number;
    public textureName: string;

    // Combat Stats
    public hp: number = 30;
    public isDead: boolean = false;
    private speed: number = 1.5;
    private attackTimer: number = 0;

    // AI State Machine
    private aiState: AIState = AIState.IDLE;
    private painTimer: number = 0;
    private readonly painDuration: number = 0.2;

    constructor(x: number, y: number, textureName: string) {
        this.x = x;
        this.y = y;
        this.textureName = textureName;
    }

    public takeDamage(amount: number) {
        if (this.isDead) return;
        this.hp -= amount;
        if (this.hp <= 0) {
            this.isDead = true;
            this.aiState = AIState.DEAD;
            this.textureName = 'enemy_dead';
        } else {
            // Enter pain state – flash red
            this.aiState = AIState.PAIN;
            this.painTimer = this.painDuration;
            this.textureName = 'enemy_pain';
        }
    }

    public update(deltaTime: number, player: Player, audio: Audio, projectileManager: ProjectileManager) {
        if (this.aiState === AIState.DEAD) return;

        const dx = player.x - this.x;
        const dy = player.y - this.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        switch (this.aiState) {
            case AIState.PAIN:
                this.painTimer -= deltaTime;
                if (this.painTimer <= 0) {
                    this.textureName = 'enemy';
                    this.aiState = AIState.CHASE;
                }
                break;

            case AIState.IDLE:
                // Wake up if player is within 8 blocks
                if (dist < 8) {
                    this.aiState = AIState.CHASE;
                }
                break;

            case AIState.CHASE:
                // Move toward player but stop at range 3 to shoot
                if (dist > 3 && dist < 8) {
                    this.x += (dx / dist) * this.speed * deltaTime;
                    this.y += (dy / dist) * this.speed * deltaTime;
                }

                this.attackTimer -= deltaTime;

                // Switch to melee or ranged attacks
                if (dist <= 0.8 && this.attackTimer <= 0) {
                    player.takeDamage(10);
                    this.attackTimer = 1.0;
                    player.dir += (Math.random() - 0.5) * 0.2;
                    audio.playPlayerHurt();
                } else if (dist > 0.8 && dist < 8 && this.attackTimer <= 0) {
                    const normX = dx / dist;
                    const normY = dy / dist;
                    projectileManager.spawn(this.x, this.y, normX, normY, 4.0, 8, 'fireball', false);
                    this.attackTimer = 2.0;
                }
                break;
        }
    }
}

export class SpriteManager {
    public sprites: Sprite[] = [];

    constructor() {
        this.reset();
    }

    public reset() {
        this.sprites = [];
        // Room 2 (east corridor)
        this.sprites.push(new Sprite(9.5, 2.5, 'enemy'));
        // Room 3 (big arena)
        this.sprites.push(new Sprite(10.5, 8.5, 'enemy'));
        this.sprites.push(new Sprite(8.5, 10.5, 'enemy'));
        // Room 4 (south chamber)
        this.sprites.push(new Sprite(3.5, 11.5, 'enemy'));
    }

    public update(deltaTime: number, player: Player, audio: Audio, projectileManager: ProjectileManager) {
        for (const sprite of this.sprites) {
            sprite.update(deltaTime, player, audio, projectileManager);
        }
    }

    public checkHitscan(player: Player, zBuffer: number[], canvasWidth: number): boolean {
        // Sort sprites by distance to ensure we hit the closest one first
        const sorted = this.sprites
            .map(sprite => ({
                sprite,
                dist: Math.sqrt(Math.pow(player.x - sprite.x, 2) + Math.pow(player.y - sprite.y, 2))
            }))
            .sort((a, b) => a.dist - b.dist);

        const centerScreenX = canvasWidth / 2;
        const dirX = Math.cos(player.dir);
        const dirY = Math.sin(player.dir);
        // Assuming FOV of PI/3 as defined in Raycaster
        const fov = Math.PI / 3;
        const planeX = -dirY * Math.tan(fov / 2);
        const planeY = dirX * Math.tan(fov / 2);

        for (const { sprite } of sorted) {
            if (sprite.isDead) continue;

            // Project sprite to screen just like in render()
            const spriteX = sprite.x - player.x;
            const spriteY = sprite.y - player.y;

            const invDet = 1.0 / (planeX * dirY - dirX * planeY);
            const transformY = invDet * (-planeY * spriteX + planeX * spriteY);

            if (transformY <= 0) continue; // Behind camera

            const transformX = invDet * (dirY * spriteX - dirX * spriteY);
            const spriteScreenX = Math.floor((canvasWidth / 2) * (1 + transformX / transformY));

            // Safe fallback if canvasHeight isn't directly passed: use standard ratio
            const hitBoxWidth = Math.abs(canvasWidth / 2 / transformY);

            // Check if center screen is inside the sprite's X boundaries
            let drawStartX = -hitBoxWidth / 2 + spriteScreenX;
            let drawEndX = hitBoxWidth / 2 + spriteScreenX;

            // Check if target is occluded by a wall
            const centerPixelDist = zBuffer[Math.floor(centerScreenX)];
            if (transformY > centerPixelDist) continue; // Wall is in the way!

            if (centerScreenX >= drawStartX && centerScreenX <= drawEndX) {
                // HIT!
                sprite.takeDamage(10);
                return true;
            }
        }
        return false;
    }

    public render(
        ctx: CanvasRenderingContext2D,
        player: Player,
        textures: { [key: string]: HTMLCanvasElement },
        zBuffer: number[],
        canvasWidth: number,
        canvasHeight: number,
        fov: number
    ) {
        // Math to project sprites (billboarding)

        // Sort sprites from far to close
        const sortedSprites = this.sprites.map(sprite => {
            const dx = player.x - sprite.x;
            const dy = player.y - sprite.y;
            return {
                sprite,
                dist: dx * dx + dy * dy // Using squared distance for sorting is faster
            };
        }).sort((a, b) => b.dist - a.dist);

        const dirX = Math.cos(player.dir);
        const dirY = Math.sin(player.dir);
        const planeX = -dirY * Math.tan(fov / 2);
        const planeY = dirX * Math.tan(fov / 2);

        for (const item of sortedSprites) {
            const sprite = item.sprite;
            const tex = textures[sprite.textureName];
            if (!tex) continue;

            // translate sprite position to relative to camera
            const spriteX = sprite.x - player.x;
            const spriteY = sprite.y - player.y;

            // Inverse camera matrix to transform sprite to camera space
            const invDet = 1.0 / (planeX * dirY - dirX * planeY);
            const transformX = invDet * (dirY * spriteX - dirX * spriteY);
            const transformY = invDet * (-planeY * spriteX + planeX * spriteY); // this is depth inside the screen

            // Sprite is behind camera
            if (transformY <= 0) continue;

            const spriteScreenX = Math.floor((canvasWidth / 2) * (1 + transformX / transformY));

            // Calculate width and height of sprite on screen
            // Assuming sprites are 1x1 map block in true scale
            // To make dead bodies look correct, squish them down
            let yOffset = 0;
            if (sprite.isDead) {
                // Flatten dead enemies to floor
                yOffset = canvasHeight / transformY / 2;
            }

            const spriteHeight = Math.abs(Math.floor(canvasHeight / transformY));
            const spriteWidth = Math.abs(Math.floor(canvasHeight / transformY));

            // Calculate drawing boundaries
            let drawStartY = -spriteHeight / 2 + canvasHeight / 2 + yOffset + player.bobOffset;
            if (drawStartY < 0) drawStartY = 0;
            let drawEndY = spriteHeight / 2 + canvasHeight / 2 + yOffset + player.bobOffset;
            if (drawEndY >= canvasHeight) drawEndY = canvasHeight - 1;

            let drawStartX = -spriteWidth / 2 + spriteScreenX;
            if (drawStartX < 0) drawStartX = 0;
            let drawEndX = spriteWidth / 2 + spriteScreenX;
            if (drawEndX >= canvasWidth) drawEndX = canvasWidth - 1;

            // Draw the sprite slice by slice, checking the Z-Buffer
            for (let stripe = Math.floor(drawStartX); stripe < drawEndX; stripe++) {
                const texX = Math.floor(256 * (stripe - (-spriteWidth / 2 + spriteScreenX)) * tex.width / spriteWidth) / 256;

                // Z-Buffer check: Only draw if the slice is closer than the wall at that pixel
                if (transformY > 0 && stripe > 0 && stripe < canvasWidth && transformY < zBuffer[stripe]) {
                    // Note: In a real game we would read pixel alpha to prevent drawing empty background,
                    // but for this simple setup we'll just draw the sliver.
                    ctx.drawImage(
                        tex,
                        Math.floor(texX), 0, 1, tex.height,
                        stripe, drawStartY, 1, drawEndY - drawStartY
                    );
                }
            }
        }
    }
}
