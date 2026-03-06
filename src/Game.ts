import { Input } from './Input';
import { Map } from './Map';
import { Player } from './Player';
import { Raycaster } from './Raycaster';
import { AssetManager } from './AssetManager';
import { SpriteManager } from './Sprite';
import { PickupManager } from './Pickup';
import { ProjectileManager } from './Projectile';
import { Audio } from './Audio';

enum GameState {
    MENU,
    PLAYING,
    GAME_OVER
}

export class Game {
    private canvas: HTMLCanvasElement;
    private ctx: CanvasRenderingContext2D;
    private input: Input;
    private map: Map;
    private player: Player;
    private raycaster: Raycaster;
    private assetManager: AssetManager;
    private spriteManager: SpriteManager;
    private pickupManager: PickupManager;
    private projectileManager: ProjectileManager;
    private audio: Audio;

    private state: GameState = GameState.MENU;
    private lastTime: number = 0;
    private animationFrameId: number = 0;

    // Weapon Animation variables
    private lastShootTime: number = 0;
    private isFiring: boolean = false;
    private fireTimer: number = 0;
    private fireDuration: number = 0.15; // seconds

    constructor(canvas: HTMLCanvasElement) {
        this.canvas = canvas;
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error("Could not get 2D rendering context.");
        this.ctx = ctx;

        // Disable anti-aliasing for the pixel art retro look
        this.ctx.imageSmoothingEnabled = false;

        this.input = new Input(this.canvas);
        this.map = new Map(16);
        this.player = new Player(2, 2, 0);
        this.raycaster = new Raycaster(canvas.width, canvas.height);
        this.assetManager = new AssetManager();
        this.spriteManager = new SpriteManager();
        this.pickupManager = new PickupManager();
        this.projectileManager = new ProjectileManager();
        this.audio = new Audio();

        // Generate our free procedural textures
        this.assetManager.generatePlaceholderTexture('brick');
        this.assetManager.generatePlaceholderTexture('enemy');
        this.assetManager.generatePlaceholderTexture('enemy_dead');
        this.assetManager.generatePlaceholderTexture('enemy_pain');
        this.assetManager.generatePlaceholderTexture('weapon');
        this.assetManager.generatePlaceholderTexture('door');
        this.assetManager.generatePlaceholderTexture('pickup_health');
        this.assetManager.generatePlaceholderTexture('pickup_ammo');
        this.assetManager.generatePlaceholderTexture('pickup_armor');
        this.assetManager.generatePlaceholderTexture('fireball');

        // Interaction listener
        window.addEventListener('click', () => {
            this.audio.init();

            if (this.state === GameState.MENU) {
                this.state = GameState.PLAYING;
            } else if (this.state === GameState.GAME_OVER) {
                // Restart
                this.player.reset(2, 2, 0);
                this.spriteManager.reset();
                this.pickupManager.reset();
                this.projectileManager.reset();
                this.state = GameState.PLAYING;
            } else if (this.state === GameState.PLAYING && !this.player.isDead) {
                const now = performance.now();
                if (now - this.lastShootTime > 300 && this.player.ammo > 0) { // Limit fire rate + ammo check
                    this.player.ammo--;
                    this.audio.playShootSound();
                    this.lastShootTime = now;
                    this.isFiring = true;
                    this.fireTimer = this.fireDuration;

                    // Hit detection call
                    const hit = this.spriteManager.checkHitscan(this.player, this.raycaster.zBuffer, this.canvas.width);
                    if (hit) {
                        this.audio.playEnemyDeath();
                    }
                }
            }
        });
    }

    public start() {
        this.lastTime = performance.now();
        this.animationFrameId = requestAnimationFrame((time) => this.loop(time));
    }

    public stop() {
        cancelAnimationFrame(this.animationFrameId);
    }

    private loop(currentTime: number) {
        const deltaTime = (currentTime - this.lastTime) / 1000.0;
        this.lastTime = currentTime;

        this.update(deltaTime);
        this.render();

        this.animationFrameId = requestAnimationFrame((time) => this.loop(time));
    }

    private update(deltaTime: number) {
        if (this.state === GameState.PLAYING) {
            this.player.update(deltaTime, this.input, this.map);

            // Player death check
            if (this.player.isDead) {
                this.state = GameState.GAME_OVER;
            }

            // Animate Weapon recoil
            if (this.isFiring) {
                this.fireTimer -= deltaTime;
                if (this.fireTimer <= 0) {
                    this.isFiring = false;
                }
            }

            // Door interaction (E key)
            if (this.input.isKeyDown('e')) {
                this.map.tryOpenDoor(this.player.x, this.player.y, this.player.dir);
            }

            // Update doors animation
            this.map.updateDoors(deltaTime);

            // Update Monsters
            this.spriteManager.update(deltaTime, this.player, this.audio, this.projectileManager);

            // Update Projectiles
            this.projectileManager.update(deltaTime, this.map, this.player);

            // Update Pickups
            this.pickupManager.update(deltaTime, this.player);
        }
    }

    private render() {
        if (this.state === GameState.MENU) {
            this.ctx.fillStyle = '#000';
            this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
            this.ctx.fillStyle = '#f00';
            this.ctx.font = '24px monospace';
            this.ctx.textAlign = 'center';
            this.ctx.fillText("NOTDOOMGUY", this.canvas.width / 2, this.canvas.height / 2 - 20);
            this.ctx.fillStyle = '#fff';
            this.ctx.font = '12px monospace';
            this.ctx.fillText("Click anywhere to start", this.canvas.width / 2, this.canvas.height / 2 + 20);
            return;
        }

        if (this.state === GameState.GAME_OVER) {
            this.ctx.fillStyle = '#500';
            this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
            this.ctx.fillStyle = '#f00';
            this.ctx.font = '24px monospace';
            this.ctx.textAlign = 'center';
            this.ctx.fillText("YOU DIED", this.canvas.width / 2, this.canvas.height / 2 - 20);
            this.ctx.fillStyle = '#fff';
            this.ctx.font = '12px monospace';
            this.ctx.fillText("Click anywhere to respawn", this.canvas.width / 2, this.canvas.height / 2 + 20);
            return;
        }

        // 1. Draw Sky (parallax gradient)
        const skyGrad = this.ctx.createLinearGradient(0, 0, 0, this.canvas.height / 2);
        skyGrad.addColorStop(0, '#0a0a2e');    // Dark blue at top
        skyGrad.addColorStop(0.5, '#1a1a5e');  // Mid blue
        skyGrad.addColorStop(1, '#4a3060');     // Purple horizon
        this.ctx.fillStyle = skyGrad;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height / 2);

        // Optional: draw some stars based on player direction for parallax feel
        const starSeed = Math.floor(this.player.dir * 10);
        this.ctx.fillStyle = '#ffffff';
        for (let i = 0; i < 20; i++) {
            const sx = ((i * 137 + starSeed * 47) % this.canvas.width);
            const sy = ((i * 89 + 31) % (this.canvas.height / 2 - 10));
            this.ctx.fillRect(sx, sy, 1, 1);
        }

        // 2. Draw Floor (dark gradient)
        const floorGrad = this.ctx.createLinearGradient(0, this.canvas.height / 2, 0, this.canvas.height);
        floorGrad.addColorStop(0, '#2a2a2a');  // Dark near horizon
        floorGrad.addColorStop(1, '#0e0e0e');  // Even darker at bottom
        this.ctx.fillStyle = floorGrad;
        this.ctx.fillRect(0, this.canvas.height / 2, this.canvas.width, this.canvas.height / 2);

        // 3. Render 3D Walls using Raycaster (Populates the Z-Buffer)
        this.raycaster.render(this.ctx, this.player, this.map, this.assetManager.textures);

        // 4. Render 2D Billboarded Sprites using SpriteManager and Z-Buffer
        this.spriteManager.render(
            this.ctx,
            this.player,
            this.assetManager.textures,
            this.raycaster.zBuffer,
            this.canvas.width,
            this.canvas.height,
            this.raycaster.fov
        );

        // 4b. Render Pickups
        this.pickupManager.render(
            this.ctx,
            this.player,
            this.assetManager.textures,
            this.raycaster.zBuffer,
            this.canvas.width,
            this.canvas.height,
            this.raycaster.fov
        );

        // 4c. Render Projectiles
        this.projectileManager.render(
            this.ctx,
            this.player,
            this.assetManager.textures,
            this.raycaster.zBuffer,
            this.canvas.width,
            this.canvas.height,
            this.raycaster.fov
        );

        // 5. Draw Weapon overlay
        this.drawWeapon();

        // 6. Draw HUD (Health + Ammo + Armor + Crosshair)
        this.ctx.fillStyle = 'white';
        this.ctx.fillRect(this.canvas.width / 2 - 2, this.canvas.height / 2 - 2, 4, 4);

        // HUD Bar background
        this.ctx.fillStyle = 'rgba(0,0,0,0.5)';
        this.ctx.fillRect(0, this.canvas.height - 24, this.canvas.width, 24);

        this.ctx.font = '11px monospace';
        this.ctx.textAlign = 'left';

        // HP
        this.ctx.fillStyle = '#f00';
        this.ctx.fillText(`HP: ${Math.ceil(this.player.hp)}`, 10, this.canvas.height - 8);

        // AMMO
        this.ctx.fillStyle = '#ff0';
        this.ctx.fillText(`AMMO: ${this.player.ammo}`, 90, this.canvas.height - 8);

        // ARMOR
        this.ctx.fillStyle = '#0af';
        this.ctx.fillText(`ARM: ${this.player.armor}`, 190, this.canvas.height - 8);

        // Door hint
        this.ctx.fillStyle = '#888';
        this.ctx.font = '9px monospace';
        this.ctx.textAlign = 'right';
        this.ctx.fillText('[E] Door', this.canvas.width - 10, this.canvas.height - 8);
    }

    private drawWeapon() {
        const tex = this.assetManager.getTexture('weapon');
        if (!tex) return;

        // Base coordinates for the weapon (bottom center)
        let wX = this.canvas.width / 2 - (tex.width / 2);
        let wY = this.canvas.height - tex.height + Math.abs(this.player.bobOffset);

        // Apply recoil offset if firing
        if (this.isFiring) {
            const p = this.fireTimer / this.fireDuration; // 1 to 0
            wY += Math.sin(p * Math.PI) * 15; // Move down
            wX += (Math.random() - 0.5) * 4; // Screen shake

            // Draw muzzle flash box
            this.ctx.fillStyle = '#fffc00';
            this.ctx.fillRect(this.canvas.width / 2 - 10, wY - 10, 20, 20);
        }

        this.ctx.drawImage(tex, wX, wY);
    }
}
