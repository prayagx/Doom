import { Input } from './Input';
import { Map } from './Map';

export class Player {
    public x: number;
    public y: number;
    public dir: number; // Direction angle in radians

    public hp: number = 100;
    public maxHp: number = 100;
    public isDead: boolean = false;

    public ammo: number = 20;
    public maxAmmo: number = 50;
    public armor: number = 0;
    public maxArmor: number = 100;

    private baseMoveSpeed: number = 3.0;
    private sprintSpeed: number = 6.0;
    private turnSpeed: number = 2.0;

    public bobTimer: number = 0;
    public bobOffset: number = 0;

    constructor(x: number, y: number, dir: number) {
        this.x = x;
        this.y = y;
        this.dir = dir;
    }

    public takeDamage(amount: number) {
        this.hp -= amount;
        if (this.hp <= 0) {
            this.hp = 0;
            this.isDead = true;
        }
    }

    public reset(x: number, y: number, dir: number) {
        this.x = x;
        this.y = y;
        this.dir = dir;
        this.hp = this.maxHp;
        this.isDead = false;
        this.ammo = 20;
        this.armor = 0;
        this.bobTimer = 0;
        this.bobOffset = 0;
    }

    public update(deltaTime: number, input: Input, map: Map) {
        if (this.isDead) return;

        // Rotation Keyboard (Only Arrow Keys now for turning)
        if (input.isKeyDown('ArrowRight')) {
            this.dir += this.turnSpeed * deltaTime;
        }
        if (input.isKeyDown('ArrowLeft')) {
            this.dir -= this.turnSpeed * deltaTime;
        }

        // Rotation Mouse
        const mouseDelta = input.getMouseDeltaX();
        if (mouseDelta !== 0) {
            const mouseSensitivity = 0.005;
            this.dir += mouseDelta * mouseSensitivity;
        }

        // Keep angle between 0 and 2PI
        const PI2 = Math.PI * 2;
        if (this.dir < 0) this.dir += PI2;
        if (this.dir > PI2) this.dir -= PI2;

        // Movement Speeds
        const isSprinting = input.isKeyDown('shift');
        const moveStep = (isSprinting ? this.sprintSpeed : this.baseMoveSpeed) * deltaTime;

        const dirX = Math.cos(this.dir);
        const dirY = Math.sin(this.dir);
        const strafeDirX = Math.cos(this.dir + Math.PI / 2);
        const strafeDirY = Math.sin(this.dir + Math.PI / 2);

        let moveX = 0;
        let moveY = 0;

        // Forward / Backward
        if (input.isKeyDown('ArrowUp') || input.isKeyDown('w')) {
            moveX += dirX * moveStep;
            moveY += dirY * moveStep;
        }
        if (input.isKeyDown('ArrowDown') || input.isKeyDown('s')) {
            moveX -= dirX * moveStep;
            moveY -= dirY * moveStep;
        }

        // Strafe Left / Right
        if (input.isKeyDown('a')) {
            moveX -= strafeDirX * moveStep;
            moveY -= strafeDirY * moveStep;
        }
        if (input.isKeyDown('d')) {
            moveX += strafeDirX * moveStep;
            moveY += strafeDirY * moveStep;
        }

        // Head Bobbing
        if (moveX !== 0 || moveY !== 0) {
            this.bobTimer += deltaTime * (isSprinting ? 15 : 10);
            this.bobOffset = Math.sin(this.bobTimer) * 12; // 12 pixels up and down
        } else {
            // Smoothly return to center
            this.bobOffset -= this.bobOffset * deltaTime * 10;
        }

        // Attempt to move on X axis
        const newX = this.x + moveX;
        const hitBox = 0.2;
        if (!map.isWall(newX + (moveX > 0 ? hitBox : -hitBox), this.y)) {
            this.x = newX;
        }

        // Attempt to move on Y axis
        const newY = this.y + moveY;
        if (!map.isWall(this.x, newY + (moveY > 0 ? hitBox : -hitBox))) {
            this.y = newY;
        }
    }
}
