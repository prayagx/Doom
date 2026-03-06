import { Player } from './Player';

export type PickupType = 'health' | 'ammo' | 'armor';

export class Pickup {
    public x: number;
    public y: number;
    public type: PickupType;
    public collected: boolean = false;
    public textureName: string;

    // Floating animation
    private bobTimer: number = Math.random() * Math.PI * 2;

    constructor(x: number, y: number, type: PickupType) {
        this.x = x;
        this.y = y;
        this.type = type;
        this.textureName = 'pickup_' + type;
    }

    public getBobOffset(): number {
        return Math.sin(this.bobTimer) * 0.1;
    }

    public update(deltaTime: number) {
        this.bobTimer += deltaTime * 3;
    }

    public tryCollect(player: Player): boolean {
        if (this.collected) return false;

        const dx = player.x - this.x;
        const dy = player.y - this.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < 0.6) {
            switch (this.type) {
                case 'health':
                    if (player.hp >= player.maxHp) return false; // Don't waste
                    player.hp = Math.min(player.hp + 25, player.maxHp);
                    break;
                case 'ammo':
                    if (player.ammo >= player.maxAmmo) return false;
                    player.ammo = Math.min(player.ammo + 10, player.maxAmmo);
                    break;
                case 'armor':
                    if (player.armor >= player.maxArmor) return false;
                    player.armor = Math.min(player.armor + 50, player.maxArmor);
                    break;
            }
            this.collected = true;
            return true;
        }
        return false;
    }
}

export class PickupManager {
    public pickups: Pickup[] = [];

    constructor() {
        this.reset();
    }

    public reset() {
        this.pickups = [];
        // Scatter pickups across the map rooms
        // Room 1 (spawn room)
        this.pickups.push(new Pickup(4.5, 3.5, 'ammo'));
        // Room 2 (east corridor)
        this.pickups.push(new Pickup(10.5, 2.5, 'health'));
        // Room 3 (big arena)
        this.pickups.push(new Pickup(12.5, 6.5, 'ammo'));
        this.pickups.push(new Pickup(8.5, 8.5, 'armor'));
        // Room 4 (south chamber)
        this.pickups.push(new Pickup(2.5, 12.5, 'health'));
    }

    public update(deltaTime: number, player: Player): PickupType | null {
        let collected: PickupType | null = null;
        for (const pickup of this.pickups) {
            if (pickup.collected) continue;
            pickup.update(deltaTime);
            if (pickup.tryCollect(player)) {
                collected = pickup.type;
            }
        }
        return collected;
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

        for (const pickup of this.pickups) {
            if (pickup.collected) continue;
            const tex = textures[pickup.textureName];
            if (!tex) continue;

            const spriteX = pickup.x - player.x;
            const spriteY = pickup.y - player.y;

            const invDet = 1.0 / (planeX * dirY - dirX * planeY);
            const transformX = invDet * (dirY * spriteX - dirX * spriteY);
            const transformY = invDet * (-planeY * spriteX + planeX * spriteY);

            if (transformY <= 0) continue;

            const spriteScreenX = Math.floor((canvasWidth / 2) * (1 + transformX / transformY));

            // Pickups are smaller than enemies (half size)
            const scale = 0.5;
            const spriteHeight = Math.abs(Math.floor(canvasHeight / transformY * scale));
            const spriteWidth = spriteHeight;

            // Place pickups on the floor
            const floorOffset = canvasHeight / transformY * 0.3;

            let drawStartY = -spriteHeight / 2 + canvasHeight / 2 + floorOffset + player.bobOffset;
            if (drawStartY < 0) drawStartY = 0;
            let drawEndY = spriteHeight / 2 + canvasHeight / 2 + floorOffset + player.bobOffset;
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
