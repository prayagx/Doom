export class Input {
    public keys: { [key: string]: boolean } = {};
    public mouseXDelta: number = 0;

    constructor(canvas: HTMLCanvasElement) {
        window.addEventListener('keydown', (e) => this.onKeyDown(e));
        window.addEventListener('keyup', (e) => this.onKeyUp(e));

        // Pointer Lock setup for mouse-look
        canvas.addEventListener('click', () => {
            canvas.requestPointerLock();
        });

        document.addEventListener('mousemove', (e) => {
            if (document.pointerLockElement === canvas) {
                this.mouseXDelta += e.movementX;
            }
        });
    }

    private onKeyDown(e: KeyboardEvent) {
        this.keys[e.key.toLowerCase()] = true;
    }

    private onKeyUp(e: KeyboardEvent) {
        this.keys[e.key.toLowerCase()] = false;
    }

    public isKeyDown(key: string): boolean {
        return !!this.keys[key.toLowerCase()];
    }

    public getMouseDeltaX(): number {
        const delta = this.mouseXDelta;
        this.mouseXDelta = 0;
        return delta;
    }
}
