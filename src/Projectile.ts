import { Player } from './Player';
import { Map } from './Map';

export class Projectile {
    public x: number;
    public y: number;
    public dirX: number;
    public dirY: number;
    public speed: number;
    public damage: number;
    public textureName: string;
    public isActive: boolean = true;
    public isPlayerOwned: boolean;

    constructor(x: number, y: number, dirX: number, dirY: number, speed: number, damage: number, textureName: string, isPlayerOwned: boolean) {
        this.x = x;
        this.y = y;
        this.dirX = dirX;
        this.dirY = dirY;
        this.speed = speed;
        this.damage = damage;
        this.textureName = textureName;
        this.isPlayerOwned = isPlayerOwned;
    }

    public update(deltaTime: number, map: Map, player: Player): boolean {
        // Move forward
        this.x += this.dirX * this.speed * deltaTime;
        this.y += this.dirY * this.speed * deltaTime;

        // Check wall collision
        if (map.isWall(this.x, this.y)) {
            this.isActive = false;
            return false;
        }

        // Check player collision (enemy projectiles)
        if (!this.isPlayerOwned) {
            const dx = player.x - this.x;
            const dy = player.y - this.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < 0.4) {
                player.takeDamage(this.damage);
                this.isActive = false;
                return true; // hit player
            }
        }

        return false;
    }
}

export class ProjectileManager {
    public projectiles: Projectile[] = [];

    public spawn(x: number, y: number, dirX: number, dirY: number, speed: number, damage: number, textureName: string, isPlayerOwned: boolean) {
        this.projectiles.push(new Projectile(x, y, dirX, dirY, speed, damage, textureName, isPlayerOwned));
    }

    public update(deltaTime: number, map: Map, player: Player) {
        for (const proj of this.projectiles) {
            if (!proj.isActive) continue;
            proj.update(deltaTime, map, player);
        }
        // Clean up dead projectiles
        this.projectiles = this.projectiles.filter(p => p.isActive);
    }

    public reset() {
        this.projectiles = [];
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
        const dirX = Math.cos(player.dir);
        const dirY = Math.sin(player.dir);
        const planeX = -dirY * Math.tan(fov / 2);
        const planeY = dirX * Math.tan(fov / 2);

        for (const proj of this.projectiles) {
            if (!proj.isActive) continue;
            const tex = textures[proj.textureName];
            if (!tex) continue;

            const spriteX = proj.x - player.x;
            const spriteY = proj.y - player.y;

            const invDet = 1.0 / (planeX * dirY - dirX * planeY);
            const transformX = invDet * (dirY * spriteX - dirX * spriteY);
            const transformY = invDet * (-planeY * spriteX + planeX * spriteY);

            if (transformY <= 0) continue;

            const spriteScreenX = Math.floor((canvasWidth / 2) * (1 + transformX / transformY));

            // Projectiles are small
            const scale = 0.3;
            const spriteHeight = Math.abs(Math.floor(canvasHeight / transformY * scale));
            const spriteWidth = spriteHeight;

            let drawStartY = -spriteHeight / 2 + canvasHeight / 2 + player.bobOffset;
            if (drawStartY < 0) drawStartY = 0;
            let drawEndY = spriteHeight / 2 + canvasHeight / 2 + player.bobOffset;
            if (drawEndY >= canvasHeight) drawEndY = canvasHeight - 1;

            let drawStartX = -spriteWidth / 2 + spriteScreenX;
            if (drawStartX < 0) drawStartX = 0;
            let drawEndX = spriteWidth / 2 + spriteScreenX;
            if (drawEndX >= canvasWidth) drawEndX = canvasWidth - 1;

            for (let stripe = Math.floor(drawStartX); stripe < drawEndX; stripe++) {
                const texX = Math.floor(256 * (stripe - (-spriteWidth / 2 + spriteScreenX)) * tex.width / spriteWidth) / 256;
                if (transformY > 0 && stripe > 0 && stripe < canvasWidth && transformY < zBuffer[stripe]) {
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
