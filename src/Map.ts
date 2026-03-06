// Tile types: 0 = empty, 1 = wall, 2 = door (closed), 3 = door (open/opening)

export interface Door {
    x: number;
    y: number;
    offset: number;    // 0 = fully closed, 1 = fully open
    state: 'closed' | 'opening' | 'open' | 'closing';
    timer: number;     // auto-close timer
}

export class Map {
    public size: number;
    public grid: number[];
    public lightGrid: number[]; // 0.0 (pitch black) to 1.0 (fully lit)
    public doors: Door[] = [];

    constructor(size: number) {
        this.size = size;
        this.grid = new Array(size * size).fill(1);
        this.lightGrid = new Array(size * size).fill(1.0);
        this.generateDoomMap();
    }

    // Generate a more interesting map with rooms and doors
    private generateDoomMap() {
        // Start with all walls
        for (let i = 0; i < this.size * this.size; i++) {
            this.grid[i] = 1;
        }

        // Carve out Room 1 (spawn room) – rows 1-5, cols 1-5
        this.carveRoom(1, 1, 5, 5);

        // Carve out Room 2 (east corridor) – rows 1-3, cols 7-12
        this.carveRoom(7, 1, 12, 3);

        // Carve out Room 3 (big arena) – rows 5-12, cols 7-13
        this.carveRoom(7, 5, 13, 12);

        // Carve out Room 4 (south chamber) – rows 8-13, cols 1-5
        this.carveRoom(1, 8, 5, 13);

        // Connecting corridor: Room 1 → Room 2 (col 6, rows 1-3)
        this.setBlock(6, 1, 0);
        this.setBlock(6, 2, 0);
        this.setBlock(6, 3, 0);

        // Connecting corridor: Room 1 → Room 3 (row 5-6, col 5-7)
        this.setBlock(5, 5, 0);
        this.setBlock(6, 5, 0);

        // Connecting corridor: Room 1 → Room 4 (col 2-3, rows 6-7)
        this.setBlock(2, 6, 0);
        this.setBlock(2, 7, 0);
        this.setBlock(3, 6, 0);
        this.setBlock(3, 7, 0);

        // Connecting corridor: Room 3 → Room 2 (col 7-8, row 4)
        this.setBlock(7, 4, 0);
        this.setBlock(8, 4, 0);

        // Add some pillars inside the big arena
        this.setBlock(9, 7, 1);
        this.setBlock(11, 9, 1);
        this.setBlock(9, 10, 1);

        // Place doors between rooms
        this.addDoor(6, 2);   // Door between Room 1 and corridor to Room 2
        this.addDoor(2, 6);   // Door between Room 1 and corridor to Room 4
        this.addDoor(7, 4);   // Door between corridor and Room 3

        // Set sector lighting
        this.setRoomLight(1, 1, 5, 5, 1.0);   // Room 1: fully lit (spawn)
        this.setRoomLight(7, 1, 12, 3, 0.7);  // Room 2: dimly lit corridor
        this.setRoomLight(7, 5, 13, 12, 0.4); // Room 3: dark arena
        this.setRoomLight(1, 8, 5, 13, 0.6);  // Room 4: moody chamber
        // Corridors
        this.setRoomLight(6, 1, 6, 3, 0.5);   // corridor between Room 1-2
        this.setRoomLight(2, 6, 3, 7, 0.5);   // corridor between Room 1-4
        this.setRoomLight(7, 4, 8, 4, 0.5);   // corridor between Room 2-3
    }

    private setRoomLight(x1: number, y1: number, x2: number, y2: number, light: number) {
        for (let y = y1; y <= y2 && y < this.size; y++) {
            for (let x = x1; x <= x2 && x < this.size; x++) {
                this.lightGrid[y * this.size + x] = light;
            }
        }
    }

    public getLightLevel(x: number, y: number): number {
        const mapX = Math.floor(x);
        const mapY = Math.floor(y);
        if (mapX < 0 || mapX >= this.size || mapY < 0 || mapY >= this.size) return 0.5;
        return this.lightGrid[mapY * this.size + mapX];
    }

    private carveRoom(x1: number, y1: number, x2: number, y2: number) {
        for (let y = y1; y <= y2 && y < this.size - 1; y++) {
            for (let x = x1; x <= x2 && x < this.size - 1; x++) {
                this.setBlock(x, y, 0);
            }
        }
    }

    private addDoor(x: number, y: number) {
        this.setBlock(x, y, 2); // 2 = door tile
        this.doors.push({
            x, y,
            offset: 0,
            state: 'closed',
            timer: 0
        });
    }

    public updateDoors(deltaTime: number) {
        const doorSpeed = 2.0; // How fast doors open/close
        const autoCloseDelay = 3.0; // Seconds before auto-closing

        for (const door of this.doors) {
            switch (door.state) {
                case 'opening':
                    door.offset += doorSpeed * deltaTime;
                    if (door.offset >= 1.0) {
                        door.offset = 1.0;
                        door.state = 'open';
                        door.timer = autoCloseDelay;
                    }
                    break;

                case 'open':
                    door.timer -= deltaTime;
                    if (door.timer <= 0) {
                        door.state = 'closing';
                    }
                    break;

                case 'closing':
                    door.offset -= doorSpeed * deltaTime;
                    if (door.offset <= 0) {
                        door.offset = 0;
                        door.state = 'closed';
                    }
                    break;
            }
        }
    }

    public tryOpenDoor(playerX: number, playerY: number, playerDir: number) {
        // Cast a short ray in front of the player to find a door
        const checkDist = 1.5;
        const targetX = Math.floor(playerX + Math.cos(playerDir) * checkDist);
        const targetY = Math.floor(playerY + Math.sin(playerDir) * checkDist);

        for (const door of this.doors) {
            if (door.x === targetX && door.y === targetY && door.state === 'closed') {
                door.state = 'opening';
                return;
            }
        }
    }

    public getDoor(x: number, y: number): Door | undefined {
        const mapX = Math.floor(x);
        const mapY = Math.floor(y);
        return this.doors.find(d => d.x === mapX && d.y === mapY);
    }

    public getBlock(x: number, y: number): number {
        const mapX = Math.floor(x);
        const mapY = Math.floor(y);
        if (mapX < 0 || mapX >= this.size || mapY < 0 || mapY >= this.size) return 1;
        return this.grid[mapY * this.size + mapX];
    }

    public setBlock(x: number, y: number, value: number) {
        if (x >= 0 && x < this.size && y >= 0 && y < this.size) {
            this.grid[y * this.size + x] = value;
        }
    }

    public isWall(x: number, y: number): boolean {
        const block = this.getBlock(x, y);
        if (block === 1) return true;
        // Doors block movement only when not fully open
        if (block === 2) {
            const door = this.getDoor(x, y);
            if (door && door.offset < 0.9) return true;
        }
        return false;
    }
}
