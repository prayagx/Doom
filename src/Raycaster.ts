import { Map } from './Map';
import { Player } from './Player';

export class Raycaster {
    private canvasWidth: number;
    private canvasHeight: number;
    public fov: number = Math.PI / 3; // 60 degrees
    public zBuffer: number[] = []; // Store perpendicular distance for sprites

    constructor(canvasWidth: number, canvasHeight: number) {
        this.canvasWidth = canvasWidth;
        this.canvasHeight = canvasHeight;
        this.zBuffer = new Array(canvasWidth).fill(0);
    }

    public render(ctx: CanvasRenderingContext2D, player: Player, map: Map, textures: { [key: string]: HTMLCanvasElement }) {
        const wallTex = textures['brick'];
        const doorTex = textures['door'];
        if (!wallTex) return;

        for (let x = 0; x < this.canvasWidth; x++) {
            const cameraX = (2 * x) / this.canvasWidth - 1;
            const dirX = Math.cos(player.dir);
            const dirY = Math.sin(player.dir);

            const planeX = -dirY * Math.tan(this.fov / 2);
            const planeY = dirX * Math.tan(this.fov / 2);

            const rayDirX = dirX + planeX * cameraX;
            const rayDirY = dirY + planeY * cameraX;

            let mapX = Math.floor(player.x);
            let mapY = Math.floor(player.y);

            let sideDistX;
            let sideDistY;

            const deltaDistX = (rayDirX === 0) ? 1e30 : Math.abs(1 / rayDirX);
            const deltaDistY = (rayDirY === 0) ? 1e30 : Math.abs(1 / rayDirY);
            let perpWallDist;

            let stepX;
            let stepY;

            let hit = 0;
            let side = 0;
            let hitDoor = false;

            if (rayDirX < 0) {
                stepX = -1;
                sideDistX = (player.x - mapX) * deltaDistX;
            } else {
                stepX = 1;
                sideDistX = (mapX + 1.0 - player.x) * deltaDistX;
            }
            if (rayDirY < 0) {
                stepY = -1;
                sideDistY = (player.y - mapY) * deltaDistY;
            } else {
                stepY = 1;
                sideDistY = (mapY + 1.0 - player.y) * deltaDistY;
            }

            while (hit === 0) {
                if (sideDistX < sideDistY) {
                    sideDistX += deltaDistX;
                    mapX += stepX;
                    side = 0;
                } else {
                    sideDistY += deltaDistY;
                    mapY += stepY;
                    side = 1;
                }
                const block = map.getBlock(mapX, mapY);
                if (block === 1) {
                    hit = 1;
                } else if (block === 2) {
                    // Door tile - check if the ray actually hits the door slab
                    const door = map.getDoor(mapX, mapY);
                    if (door) {
                        // If door is mostly closed, it's a hit
                        if (door.offset < 0.9) {
                            hit = 1;
                            hitDoor = true;
                        }
                        // If open, ray passes through
                    } else {
                        hit = 1;
                    }
                }
            }

            if (side === 0) {
                perpWallDist = (sideDistX - deltaDistX);
            } else {
                perpWallDist = (sideDistY - deltaDistY);
            }

            // Save Z-Buffer for Sprite rendering
            this.zBuffer[x] = perpWallDist;

            const lineHeight = Math.floor(this.canvasHeight / perpWallDist);

            let drawStart = -lineHeight / 2 + this.canvasHeight / 2 + player.bobOffset;
            if (drawStart < 0) drawStart = 0;
            let drawEnd = lineHeight / 2 + this.canvasHeight / 2 + player.bobOffset;
            if (drawEnd >= this.canvasHeight) drawEnd = this.canvasHeight - 1;

            // Texturing calculations
            let wallX;
            if (side === 0) {
                wallX = player.y + perpWallDist * rayDirY;
            } else {
                wallX = player.x + perpWallDist * rayDirX;
            }
            wallX -= Math.floor(wallX);

            // Pick the right texture
            const activeTex = (hitDoor && doorTex) ? doorTex : wallTex;

            let texX = Math.floor(wallX * activeTex.width);
            if (side === 0 && rayDirX > 0) texX = activeTex.width - texX - 1;
            if (side === 1 && rayDirY < 0) texX = activeTex.width - texX - 1;

            ctx.drawImage(
                activeTex,
                texX, 0, 1, activeTex.height,
                x, drawStart, 1, drawEnd - drawStart
            );

            // Sector-based lighting combined with distance fog
            const sectorLight = map.getLightLevel(mapX, mapY);
            const distanceFog = perpWallDist / 6.0;
            const darkness = Math.min(0.85, distanceFog + (1.0 - sectorLight) * 0.6);
            ctx.fillStyle = `rgba(0,0,0,${darkness})`;
            ctx.fillRect(x, Math.floor(drawStart), 1, Math.ceil(drawEnd - drawStart));

            if (side === 1) {
                ctx.fillStyle = `rgba(0,0,0,0.15)`;
                ctx.fillRect(x, Math.floor(drawStart), 1, Math.ceil(drawEnd - drawStart));
            }
        }
    }
}
