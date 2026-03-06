export class AssetManager {
    public textures: { [key: string]: HTMLCanvasElement } = {};

    constructor() { }

    public generatePlaceholderTexture(name: string) {
        if (name === 'brick') {
            const size = 64;
            const canvas = document.createElement('canvas');
            canvas.width = size;
            canvas.height = size;
            const ctx = canvas.getContext('2d');
            if (!ctx) return;

            ctx.fillStyle = '#662222';
            ctx.fillRect(0, 0, size, size);

            ctx.fillStyle = '#441111';
            for (let y = 0; y < size; y += 16) {
                const offsetX = (y / 16) % 2 === 0 ? 0 : 16;
                for (let x = -16; x < size; x += 32) {
                    ctx.fillRect(x + offsetX, y, 30, 14);
                }
            }
            this.textures[name] = canvas;
        } else if (name === 'enemy') {
            const size = 64;
            const canvas = document.createElement('canvas');
            canvas.width = size;
            canvas.height = size;
            const ctx = canvas.getContext('2d');
            if (!ctx) return;

            // Make a scary little floating eye creature
            ctx.fillStyle = 'transparent';
            ctx.fillRect(0, 0, size, size);

            ctx.fillStyle = '#11aa11';
            ctx.beginPath();
            ctx.arc(32, 32, 20, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(32, 28, 10, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = '#ff0000';
            ctx.beginPath();
            ctx.arc(32, 28, 4, 0, Math.PI * 2);
            ctx.fill();

            // Add a mouth
            ctx.fillStyle = '#000000';
            ctx.fillRect(24, 44, 16, 4);

            this.textures[name] = canvas;
        } else if (name === 'enemy_dead') {
            const size = 64;
            const canvas = document.createElement('canvas');
            canvas.width = size;
            canvas.height = size;
            const ctx = canvas.getContext('2d');
            if (!ctx) return;

            ctx.fillStyle = 'transparent';
            ctx.fillRect(0, 0, size, size);

            // A squished bloody mess lying on the floor
            ctx.fillStyle = '#aa1111'; // Blood red
            ctx.beginPath();
            ctx.ellipse(32, 54, 25, 8, 0, 0, Math.PI * 2);
            ctx.fill();

            // Remains of the eye
            ctx.fillStyle = '#11aa11';
            ctx.beginPath();
            ctx.ellipse(32, 52, 12, 4, 0, 0, Math.PI * 2);
            ctx.fill();

            this.textures[name] = canvas;
        } else if (name === 'enemy_pain') {
            const size = 64;
            const canvas = document.createElement('canvas');
            canvas.width = size;
            canvas.height = size;
            const ctx = canvas.getContext('2d');
            if (!ctx) return;

            ctx.fillStyle = 'transparent';
            ctx.fillRect(0, 0, size, size);

            // Red-tinted version of the enemy (pain flash)
            ctx.fillStyle = '#ff2222';
            ctx.beginPath();
            ctx.arc(32, 32, 20, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = '#ffaaaa';
            ctx.beginPath();
            ctx.arc(32, 28, 10, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = '#ff0000';
            ctx.beginPath();
            ctx.arc(32, 28, 4, 0, Math.PI * 2);
            ctx.fill();

            this.textures[name] = canvas;
        } else if (name === 'weapon') {
            const size = 128; // bigger for weapon
            const canvas = document.createElement('canvas');
            canvas.width = size;
            canvas.height = size;
            const ctx = canvas.getContext('2d');
            if (!ctx) return;

            // Draw a chunky retro shotgun centered at the bottom
            ctx.fillStyle = '#333333'; // Dark barrel
            ctx.fillRect(48, 32, 32, 96);

            ctx.fillStyle = '#555555'; // Highlight
            ctx.fillRect(52, 32, 8, 96);

            ctx.fillStyle = '#8B4513'; // Brown handle
            ctx.fillRect(40, 96, 48, 32);

            this.textures[name] = canvas;
        } else if (name === 'door') {
            const size = 64;
            const canvas = document.createElement('canvas');
            canvas.width = size;
            canvas.height = size;
            const ctx = canvas.getContext('2d');
            if (!ctx) return;

            // Steel door with a horizontal slab look
            ctx.fillStyle = '#556677';
            ctx.fillRect(0, 0, size, size);

            // Horizontal slats
            ctx.fillStyle = '#445566';
            for (let y = 0; y < size; y += 16) {
                ctx.fillRect(0, y, size, 2);
            }

            // Door handle / keycard slot
            ctx.fillStyle = '#ffcc00';
            ctx.fillRect(48, 26, 8, 12);

            // Border frame
            ctx.strokeStyle = '#334455';
            ctx.lineWidth = 3;
            ctx.strokeRect(1, 1, size - 2, size - 2);

            this.textures[name] = canvas;
        } else if (name === 'pickup_health') {
            const size = 32;
            const canvas = document.createElement('canvas');
            canvas.width = size;
            canvas.height = size;
            const ctx = canvas.getContext('2d');
            if (!ctx) return;

            // White box with red cross
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(4, 4, 24, 24);
            ctx.fillStyle = '#ff0000';
            ctx.fillRect(13, 8, 6, 16);  // vertical
            ctx.fillRect(8, 13, 16, 6);  // horizontal

            this.textures[name] = canvas;
        } else if (name === 'pickup_ammo') {
            const size = 32;
            const canvas = document.createElement('canvas');
            canvas.width = size;
            canvas.height = size;
            const ctx = canvas.getContext('2d');
            if (!ctx) return;

            // Brown ammo box
            ctx.fillStyle = '#8B6914';
            ctx.fillRect(4, 8, 24, 20);
            ctx.fillStyle = '#DAA520';
            ctx.fillRect(6, 10, 20, 16);
            // Bullet icons
            ctx.fillStyle = '#333';
            ctx.fillRect(9, 14, 4, 10);
            ctx.fillRect(15, 14, 4, 10);
            ctx.fillRect(21, 14, 4, 10);

            this.textures[name] = canvas;
        } else if (name === 'pickup_armor') {
            const size = 32;
            const canvas = document.createElement('canvas');
            canvas.width = size;
            canvas.height = size;
            const ctx = canvas.getContext('2d');
            if (!ctx) return;

            // Green armor shield
            ctx.fillStyle = '#228B22';
            ctx.beginPath();
            ctx.moveTo(16, 4);
            ctx.lineTo(28, 12);
            ctx.lineTo(24, 28);
            ctx.lineTo(16, 30);
            ctx.lineTo(8, 28);
            ctx.lineTo(4, 12);
            ctx.closePath();
            ctx.fill();
            ctx.strokeStyle = '#006400';
            ctx.lineWidth = 2;
            ctx.stroke();

            this.textures[name] = canvas;
        } else if (name === 'fireball') {
            const size = 16;
            const canvas = document.createElement('canvas');
            canvas.width = size;
            canvas.height = size;
            const ctx = canvas.getContext('2d');
            if (!ctx) return;

            // Glowing orange fireball
            ctx.fillStyle = '#ff4400';
            ctx.beginPath();
            ctx.arc(8, 8, 7, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#ffcc00';
            ctx.beginPath();
            ctx.arc(8, 8, 4, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(8, 8, 2, 0, Math.PI * 2);
            ctx.fill();

            this.textures[name] = canvas;
        }
    }

    public getTexture(name: string): HTMLCanvasElement | null {
        return this.textures[name] || null;
    }
}
