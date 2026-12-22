import { GAME_STATES } from "./state.js";
import { LEVELS } from "./levels.js";
import { drawTitle, drawButton, isPointInRect } from "./renderer.js";
import { getScoreSummary } from "./gameplay.js";
import { getVolume, setVolume, getMuted, toggleMute } from "./audio.js";

let mouseX = -1;
let mouseY = -1;
let isMouseDown = false;
const hoverStates = new Map();

export const gameSettings = {
    soundEffects: true,
    music: true,
    visualEffects: true
};

function getHoverAmount(id, isHovered) {
    const current = hoverStates.get(id) || 0;
    const target = isHovered ? 1 : 0;
    const next = current + (target - current) * 0.22;
    hoverStates.set(id, next);
    return next;
}

function getMainMenuButtons(canvas) {
    const btnWidth = 240;
    const btnHeight = 40;
    const centerX = canvas.width / 2 - btnWidth / 2;
    const startY = canvas.height / 2 - 20;
    const gap = 50;

    return [
        { id: "play", label: "Play", isHighlighted: true, rect: { x: centerX, y: startY, width: btnWidth, height: btnHeight } },
        { id: "levels", label: "Level Selection", rect: { x: centerX, y: startY + gap, width: btnWidth, height: btnHeight } },
        { id: "howToPlay", label: "How to Play", rect: { x: centerX, y: startY + gap * 2, width: btnWidth, height: btnHeight } },
        { id: "settings", label: "Settings", rect: { x: centerX, y: startY + gap * 3, width: btnWidth, height: btnHeight } },
        { id: "credits", label: "Credits", rect: { x: centerX, y: startY + gap * 4, width: btnWidth, height: btnHeight } }
    ];
}

function getLevelSelectButtons(canvas) {
    const btnWidth = 300;
    const btnHeight = 42;
    const centerX = canvas.width / 2 - btnWidth / 2;
    const startY = 140;
    const gap = 54;

    const levelButtons = LEVELS.map((level, index) => ({
        id: `level-${index}`,
        levelIndex: index,
        label: level.name,
        rect: { x: centerX, y: startY + index * gap, width: btnWidth, height: btnHeight }
    }));

    const backButton = {
        id: "back",
        label: "Back to Menu",
        rect: { x: centerX, y: startY + LEVELS.length * gap + 12, width: btnWidth, height: btnHeight }
    };

    return { levelButtons, backButton };
}

function getBackButton(canvas) {
    const btnWidth = 220;
    const btnHeight = 42;
    return {
        id: "back",
        label: "Back to Menu",
        rect: { x: canvas.width / 2 - btnWidth / 2, y: canvas.height - 90, width: btnWidth, height: btnHeight }
    };
}

function getSettingsButtons(canvas) {
    const btnWidth = 300;
    const btnHeight = 42;
    const centerX = canvas.width / 2 - btnWidth / 2;
    const volPercent = Math.round(getVolume() * 100);
    return [
        {
            id: "mute",
            label: `Audio: ${getMuted() ? "MUTED" : "ON"}`,
            isHighlighted: !getMuted(),
            rect: { x: centerX, y: 155, width: btnWidth, height: btnHeight }
        },
        {
            id: "volume",
            label: `Master Volume: ${volPercent}%`,
            isHighlighted: volPercent > 0,
            rect: { x: centerX, y: 210, width: btnWidth, height: btnHeight }
        },
        {
            id: "music",
            label: `Music: ${gameSettings.music ? "ON" : "OFF"}`,
            isHighlighted: gameSettings.music,
            rect: { x: centerX, y: 265, width: btnWidth, height: btnHeight }
        },
        {
            id: "vfx",
            label: `Visual Effects: ${gameSettings.visualEffects ? "ON" : "OFF"}`,
            isHighlighted: gameSettings.visualEffects,
            rect: { x: centerX, y: 320, width: btnWidth, height: btnHeight }
        }
    ];
}

function getPauseButtons(canvas) {
    const btnWidth = 220;
    const btnHeight = 44;
    const centerX = canvas.width / 2 - btnWidth / 2;
    return [
        { id: "resume", label: "Resume", isHighlighted: true, rect: { x: centerX, y: canvas.height / 2 + 10, width: btnWidth, height: btnHeight } },
        { id: "menu", label: "Main Menu", rect: { x: centerX, y: canvas.height / 2 + 68, width: btnWidth, height: btnHeight } }
    ];
}

function drawInteractiveButton(ctx, btn) {
    const hovered = isPointInRect(mouseX, mouseY, btn.rect);
    const hoverAmount = getHoverAmount(btn.id, hovered);
    drawButton(ctx, btn.rect, btn.label, {
        isHighlighted: btn.isHighlighted,
        hoverAmount,
        isPressed: hovered && isMouseDown
    });
}

function drawPanelHeader(ctx, canvas, title) {
    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "bold 32px system-ui, -apple-system, sans-serif";
    ctx.fillStyle = "#f8fafc";
    ctx.fillText(title, canvas.width / 2, 80);
    ctx.restore();
}

export function handleMenuMouseMove(x, y) {
    mouseX = x;
    mouseY = y;
}

export function handleMenuMouseDown(pressed) {
    isMouseDown = pressed;
}

export function renderMenu(ctx, canvas, stateManager, time = 0) {
    const state = stateManager.getState();

    if (state === GAME_STATES.MENU) {
        drawTitle(ctx, canvas, -110, time);
        getMainMenuButtons(canvas).forEach((btn) => drawInteractiveButton(ctx, btn));
        return;
    }

    if (state === GAME_STATES.LEVEL_SELECT) {
        drawPanelHeader(ctx, canvas, "Select a Level");
        const { levelButtons, backButton } = getLevelSelectButtons(canvas);
        levelButtons.forEach((btn) => drawInteractiveButton(ctx, btn));
        drawInteractiveButton(ctx, backButton);
        return;
    }

    if (state === GAME_STATES.HOW_TO_PLAY) {
        drawPanelHeader(ctx, canvas, "How to Play");
        ctx.save();
        ctx.fillStyle = "rgba(15, 23, 42, 0.8)";
        ctx.strokeStyle = "rgba(34, 211, 238, 0.35)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(canvas.width / 2 - 280, 140, 560, 250, 12);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#e2e8f0";
        ctx.font = "17px system-ui, -apple-system, sans-serif";
        ctx.textAlign = "center";
        const lines = [
            "1. Deploy marimba units and rheostat nodes on the stage grid.",
            "2. Manage your energy wisely to power conveyor lanes.",
            "3. Reach the target score to complete each of the 5 levels.",
            "4. Use the Pause button anytime during gameplay."
        ];
        lines.forEach((line, i) => {
            ctx.fillText(line, canvas.width / 2, 195 + i * 44);
        });
        ctx.restore();

        drawInteractiveButton(ctx, getBackButton(canvas));
        return;
    }

    if (state === GAME_STATES.SETTINGS) {
        drawPanelHeader(ctx, canvas, "Settings");
        getSettingsButtons(canvas).forEach((btn) => drawInteractiveButton(ctx, btn));
        drawInteractiveButton(ctx, getBackButton(canvas));
        return;
    }

    if (state === GAME_STATES.CREDITS) {
        drawPanelHeader(ctx, canvas, "Credits");
        ctx.save();
        ctx.fillStyle = "rgba(15, 23, 42, 0.8)";
        ctx.strokeStyle = "rgba(232, 121, 249, 0.35)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(canvas.width / 2 - 240, 160, 480, 200, 12);
        ctx.fill();
        ctx.stroke();

        ctx.textAlign = "center";
        ctx.fillStyle = "#f8fafc";
        ctx.font = "bold 20px system-ui, -apple-system, sans-serif";
        ctx.fillText("MARIMBA RHEOSTAT", canvas.width / 2, 220);

        ctx.fillStyle = "#fbbf24";
        ctx.font = "16px system-ui, -apple-system, sans-serif";
        ctx.fillText("2D Arcade Strategy Game", canvas.width / 2, 255);

        ctx.fillStyle = "#cbd5e1";
        ctx.fillText("Built with HTML5 Canvas & JavaScript", canvas.width / 2, 295);
        ctx.restore();

        drawInteractiveButton(ctx, getBackButton(canvas));
        return;
    }

    if (state === GAME_STATES.PAUSED) {
        ctx.save();
        ctx.fillStyle = "rgba(12, 10, 29, 0.78)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.restore();

        drawPanelHeader(ctx, canvas, "Game Paused");
        getPauseButtons(canvas).forEach((btn) => drawInteractiveButton(ctx, btn));
        return;
    }

    if (state === GAME_STATES.GAME_OVER) {
        const { score, deliveredCount } = getScoreSummary();
        ctx.save();
        ctx.fillStyle = "rgba(24, 10, 18, 0.85)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.restore();

        drawPanelHeader(ctx, canvas, "Collision Detected - Game Over");

        ctx.save();
        ctx.textAlign = "center";
        ctx.fillStyle = "#fbbf24";
        ctx.font = "bold 22px system-ui, -apple-system, sans-serif";
        ctx.fillText(`Final Score: ${score}`, canvas.width / 2, canvas.height / 2 - 55);
        ctx.fillStyle = "#cbd5e1";
        ctx.font = "16px system-ui, -apple-system, sans-serif";
        ctx.fillText(`Objects Delivered: ${deliveredCount}`, canvas.width / 2, canvas.height / 2 - 22);
        ctx.restore();

        const btnWidth = 220;
        const btnHeight = 44;
        const centerX = canvas.width / 2 - btnWidth / 2;
        drawInteractiveButton(ctx, {
            id: "restart",
            label: "Restart Level",
            isHighlighted: true,
            rect: { x: centerX, y: canvas.height / 2 + 10, width: btnWidth, height: btnHeight }
        });
        drawInteractiveButton(ctx, {
            id: "menu",
            label: "Main Menu",
            rect: { x: centerX, y: canvas.height / 2 + 68, width: btnWidth, height: btnHeight }
        });
        return;
    }

    if (state === GAME_STATES.VICTORY) {
        const { score, deliveredCount } = getScoreSummary();
        const hasNext = stateManager.getLevelIndex() + 1 < LEVELS.length;
        ctx.save();
        ctx.fillStyle = "rgba(10, 24, 20, 0.85)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Celebratory resonance particles for final victory
        if (!hasNext) {
            const colors = ["#22d3ee", "#fbbf24", "#e879f9", "#34d399"];
            for (let i = 0; i < 18; i++) {
                const px = ((i * 97 + time * 40) % (canvas.width - 80)) + 40;
                const py = ((i * 53 + Math.sin(time * 2 + i) * 40) % (canvas.height - 80)) + 40;
                ctx.fillStyle = colors[i % colors.length];
                ctx.globalAlpha = 0.65;
                ctx.beginPath();
                ctx.arc(px, py, 4 + (i % 3), 0, Math.PI * 2);
                ctx.fill();
            }
        }
        ctx.restore();

        drawPanelHeader(
            ctx,
            canvas,
            hasNext ? "Level Complete!" : "GRAND AMPHITHEATER CONQUERED!"
        );

        ctx.save();
        ctx.textAlign = "center";
        ctx.fillStyle = "#34d399";
        ctx.font = "bold 22px system-ui, -apple-system, sans-serif";
        ctx.fillText(`Final Score: ${score}`, canvas.width / 2, canvas.height / 2 - 55);
        ctx.fillStyle = "#cbd5e1";
        ctx.font = "16px system-ui, -apple-system, sans-serif";
        ctx.fillText(`Objects Delivered: ${deliveredCount}`, canvas.width / 2, canvas.height / 2 - 22);
        ctx.restore();

        const btnWidth = 220;
        const btnHeight = 42;
        const centerX = canvas.width / 2 - btnWidth / 2;
        let y = canvas.height / 2 + 8;

        if (hasNext) {
            drawInteractiveButton(ctx, {
                id: "nextLevel",
                label: "Next Level",
                isHighlighted: true,
                rect: { x: centerX, y, width: btnWidth, height: btnHeight }
            });
            y += 54;
        }
        drawInteractiveButton(ctx, {
            id: "restart",
            label: "Restart Level",
            isHighlighted: !hasNext,
            rect: { x: centerX, y, width: btnWidth, height: btnHeight }
        });
        drawInteractiveButton(ctx, {
            id: "menu",
            label: "Main Menu",
            rect: { x: centerX, y: y + 54, width: btnWidth, height: btnHeight }
        });
    }
}

export function handleMenuClick(x, y, canvas, stateManager, onStartLevel) {
    const state = stateManager.getState();

    if (state === GAME_STATES.MENU) {
        for (const btn of getMainMenuButtons(canvas)) {
            if (isPointInRect(x, y, btn.rect)) {
                if (btn.id === "play") onStartLevel(0);
                else if (btn.id === "levels") stateManager.setState(GAME_STATES.LEVEL_SELECT);
                else if (btn.id === "howToPlay") stateManager.setState(GAME_STATES.HOW_TO_PLAY);
                else if (btn.id === "settings") stateManager.setState(GAME_STATES.SETTINGS);
                else if (btn.id === "credits") stateManager.setState(GAME_STATES.CREDITS);
                return;
            }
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
        if (isPointInRect(x, y, backButton.rect)) {
            stateManager.setState(GAME_STATES.MENU);
        }
        return;
    }

    if (state === GAME_STATES.HOW_TO_PLAY || state === GAME_STATES.CREDITS) {
        if (isPointInRect(x, y, getBackButton(canvas).rect)) {
            stateManager.setState(GAME_STATES.MENU);
        }
        return;
    }

    if (state === GAME_STATES.SETTINGS) {
        for (const btn of getSettingsButtons(canvas)) {
            if (isPointInRect(x, y, btn.rect)) {
                if (btn.id === "mute") {
                    const muted = toggleMute();
                    gameSettings.soundEffects = !muted;
                } else if (btn.id === "volume") {
                    const steps = [0, 0.25, 0.5, 0.75, 1];
                    const cur = Math.round(getVolume() * 100) / 100;
                    const idx = steps.findIndex((s) => Math.abs(s - cur) < 0.05);
                    setVolume(steps[(idx + 1) % steps.length]);
                } else if (btn.id === "music") {
                    gameSettings.music = !gameSettings.music;
                } else if (btn.id === "vfx") {
                    gameSettings.visualEffects = !gameSettings.visualEffects;
                }
                return;
            }
        }
        if (isPointInRect(x, y, getBackButton(canvas).rect)) {
            stateManager.setState(GAME_STATES.MENU);
        }
        return;
    }

    if (state === GAME_STATES.PAUSED) {
        for (const btn of getPauseButtons(canvas)) {
            if (isPointInRect(x, y, btn.rect)) {
                if (btn.id === "resume") stateManager.setState(GAME_STATES.PLAYING);
                else if (btn.id === "menu") stateManager.setState(GAME_STATES.MENU);
                return;
            }
        }
        return;
    }

    if (state === GAME_STATES.GAME_OVER) {
        const btnWidth = 220;
        const btnHeight = 44;
        const centerX = canvas.width / 2 - btnWidth / 2;
        const restartRect = { x: centerX, y: canvas.height / 2 + 10, width: btnWidth, height: btnHeight };
        const menuRect = { x: centerX, y: canvas.height / 2 + 68, width: btnWidth, height: btnHeight };

        if (isPointInRect(x, y, restartRect)) {
            onStartLevel(stateManager.getLevelIndex());
        } else if (isPointInRect(x, y, menuRect)) {
            stateManager.setState(GAME_STATES.MENU);
        }
        return;
    }

    if (state === GAME_STATES.VICTORY) {
        const hasNext = stateManager.getLevelIndex() + 1 < LEVELS.length;
        const btnWidth = 220;
        const btnHeight = 42;
        const centerX = canvas.width / 2 - btnWidth / 2;
        let y = canvas.height / 2 + 8;

        if (hasNext) {
            const nextRect = { x: centerX, y, width: btnWidth, height: btnHeight };
            if (isPointInRect(x, y, nextRect)) {
                onStartLevel(stateManager.getLevelIndex() + 1);
                return;
            }
            y += 54;
        }

        const restartRect = { x: centerX, y, width: btnWidth, height: btnHeight };
        const menuRect = { x: centerX, y: y + 54, width: btnWidth, height: btnHeight };
        if (isPointInRect(x, y, restartRect)) {
            onStartLevel(stateManager.getLevelIndex());
        } else if (isPointInRect(x, y, menuRect)) {
            stateManager.setState(GAME_STATES.MENU);
        }
    }
}
