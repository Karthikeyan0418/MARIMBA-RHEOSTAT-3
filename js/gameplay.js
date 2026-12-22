import { GAME_STATES } from "./state.js";
import { getLevel } from "./levels.js";
import { drawButton, isPointInRect } from "./renderer.js";

let activeLevel = null;
let energy = 0;
let score = 0;

function getPauseButton(canvas) {
    return { x: canvas.width - 120, y: 16, width: 100, height: 34 };
}

export function initLevel(levelIndex, stateManager) {
    stateManager.setLevelIndex(levelIndex);
    activeLevel = getLevel(levelIndex);
    energy = activeLevel.startingEnergy;
    score = 0;
    stateManager.setState(GAME_STATES.PLAYING);
}

export function updateGameplay(_deltaTime) {
    // Gameplay update loop placeholder for future mechanics
}

export function renderGameplay(ctx, canvas) {
    if (!activeLevel) return;

    // Top HUD bar
    ctx.save();
    ctx.fillStyle = "rgba(22, 27, 34, 0.85)";
    ctx.fillRect(0, 0, canvas.width, 64);
    ctx.strokeStyle = "#30363d";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, 64);
    ctx.lineTo(canvas.width, 64);
    ctx.stroke();

    ctx.fillStyle = "#f0f6fc";
    ctx.font = "bold 18px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(activeLevel.name, 20, 32);

    ctx.fillStyle = "#8b949e";
    ctx.font = "15px system-ui, -apple-system, sans-serif";
    ctx.fillText(`Energy: ${energy}   |   Score: ${score} / ${activeLevel.targetScore}`, 320, 32);
    ctx.restore();

    drawButton(ctx, getPauseButton(canvas), "Pause");

    // Level playfield placeholder
    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#8b949e";
    ctx.font = "16px system-ui, -apple-system, sans-serif";
    ctx.fillText(
        `${activeLevel.description} (Grid: ${activeLevel.gridCols}x${activeLevel.gridRows})`,
        canvas.width / 2,
        canvas.height / 2
    );
    ctx.restore();
}

export function handleGameplayClick(x, y, canvas, stateManager) {
    if (isPointInRect(x, y, getPauseButton(canvas))) {
        stateManager.setState(GAME_STATES.PAUSED);
    }
}
