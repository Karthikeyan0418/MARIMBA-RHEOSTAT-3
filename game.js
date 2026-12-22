import { GAME_STATES, createStateManager } from "./js/state.js";
import { drawBackground } from "./js/renderer.js";
import {
    renderMenu,
    handleMenuClick,
    handleMenuMouseMove,
    handleMenuMouseDown
} from "./js/menu.js";
import { initLevel, updateGameplay, renderGameplay, handleGameplayClick } from "./js/gameplay.js";

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const stateManager = createStateManager();

let lastTime = 0;

function getCanvasCoordinates(event) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
        x: (event.clientX - rect.left) * scaleX,
        y: (event.clientY - rect.top) * scaleY
    };
}

function startLevel(levelIndex) {
    initLevel(levelIndex, stateManager);
}

canvas.addEventListener("mousemove", (event) => {
    const { x, y } = getCanvasCoordinates(event);
    handleMenuMouseMove(x, y);
});

canvas.addEventListener("mousedown", () => {
    handleMenuMouseDown(true);
});

window.addEventListener("mouseup", () => {
    handleMenuMouseDown(false);
});

canvas.addEventListener("click", (event) => {
    const { x, y } = getCanvasCoordinates(event);
    const state = stateManager.getState();

    if (state === GAME_STATES.PLAYING) {
        handleGameplayClick(x, y, canvas, stateManager);
    } else {
        handleMenuClick(x, y, canvas, stateManager, startLevel);
    }
});

function gameLoop(timestamp) {
    const deltaTime = timestamp - lastTime;
    lastTime = timestamp;
    const timeSeconds = timestamp * 0.001;

    drawBackground(ctx, canvas, timeSeconds);

    const state = stateManager.getState();
    if (state === GAME_STATES.PLAYING) {
        updateGameplay(deltaTime);
        renderGameplay(ctx, canvas);
    } else if (state === GAME_STATES.PAUSED) {
        renderGameplay(ctx, canvas);
        renderMenu(ctx, canvas, stateManager, timeSeconds);
    } else {
        renderMenu(ctx, canvas, stateManager, timeSeconds);
    }

    requestAnimationFrame(gameLoop);
}

window.addEventListener("DOMContentLoaded", () => {
    requestAnimationFrame(gameLoop);
});
