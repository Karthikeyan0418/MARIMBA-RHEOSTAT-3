import { GAME_STATES } from "./state.js";
import { LEVELS } from "./levels.js";
import { drawTitle, drawButton, isPointInRect } from "./renderer.js";

function getMainMenuButtons(canvas) {
    const btnWidth = 220;
    const btnHeight = 44;
    const centerX = canvas.width / 2 - btnWidth / 2;

    return {
        play: { x: centerX, y: canvas.height / 2 + 20, width: btnWidth, height: btnHeight },
        levels: { x: centerX, y: canvas.height / 2 + 78, width: btnWidth, height: btnHeight }
    };
}

function getLevelSelectButtons(canvas) {
    const btnWidth = 300;
    const btnHeight = 42;
    const centerX = canvas.width / 2 - btnWidth / 2;
    const startY = 140;
    const gap = 54;

    const levelButtons = LEVELS.map((level, index) => ({
        levelIndex: index,
        label: level.name,
        rect: {
            x: centerX,
            y: startY + index * gap,
            width: btnWidth,
            height: btnHeight
        }
    }));

    const backButton = {
        x: centerX,
        y: startY + LEVELS.length * gap + 12,
        width: btnWidth,
        height: btnHeight
    };

    return { levelButtons, backButton };
}

export function renderMenu(ctx, canvas, stateManager) {
    const state = stateManager.getState();

    if (state === GAME_STATES.MENU) {
        drawTitle(ctx, canvas, -60);
        const buttons = getMainMenuButtons(canvas);
        drawButton(ctx, buttons.play, "Start Game", true);
        drawButton(ctx, buttons.levels, "Select Level");
        return;
    }

    if (state === GAME_STATES.LEVEL_SELECT) {
        ctx.save();
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.font = "bold 32px system-ui, -apple-system, sans-serif";
        ctx.fillStyle = "#f0f6fc";
        ctx.fillText("Select a Level", canvas.width / 2, 80);
        ctx.restore();

        const { levelButtons, backButton } = getLevelSelectButtons(canvas);
        levelButtons.forEach((btn) => drawButton(ctx, btn.rect, btn.label));
        drawButton(ctx, backButton, "Back to Menu");
        return;
    }

    if (state === GAME_STATES.PAUSED) {
        ctx.save();
        ctx.fillStyle = "rgba(13, 17, 23, 0.75)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.font = "bold 36px system-ui, -apple-system, sans-serif";
        ctx.fillStyle = "#f0f6fc";
        ctx.fillText("Game Paused", canvas.width / 2, canvas.height / 2 - 40);
        ctx.restore();

        const buttons = getMainMenuButtons(canvas);
        drawButton(ctx, buttons.play, "Resume", true);
        drawButton(ctx, buttons.levels, "Main Menu");
    }
}

export function handleMenuClick(x, y, canvas, stateManager, onStartLevel) {
    const state = stateManager.getState();

    if (state === GAME_STATES.MENU) {
        const buttons = getMainMenuButtons(canvas);
        if (isPointInRect(x, y, buttons.play)) {
            onStartLevel(0);
        } else if (isPointInRect(x, y, buttons.levels)) {
            stateManager.setState(GAME_STATES.LEVEL_SELECT);
        }
        return;
    }

    if (state === GAME_STATES.LEVEL_SELECT) {
        const { levelButtons, backButton } = getLevelSelectButtons(canvas);
        for (const btn of levelButtons) {
            if (isPointInRect(x, y, btn.rect)) {
                onStartLevel(btn.levelIndex);
                return;
            }
        }
        if (isPointInRect(x, y, backButton)) {
            stateManager.setState(GAME_STATES.MENU);
        }
        return;
    }

    if (state === GAME_STATES.PAUSED) {
        const buttons = getMainMenuButtons(canvas);
        if (isPointInRect(x, y, buttons.play)) {
            stateManager.setState(GAME_STATES.PLAYING);
        } else if (isPointInRect(x, y, buttons.levels)) {
            stateManager.setState(GAME_STATES.MENU);
        }
    }
}
