import { Game } from './Game';

// Initialize the game when the DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
    if (!canvas) {
        throw new Error("Could not find game canvas element.");
    }

    const game = new Game(canvas);
    game.start();
});
