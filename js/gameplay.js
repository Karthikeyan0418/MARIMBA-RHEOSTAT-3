import { GAME_STATES } from "./state.js";
import { getLevel } from "./levels.js";
import { drawButton, isPointInRect } from "./renderer.js";

const SPEED_PRESETS = [50, 95, 140, 190];

let activeLevel = null;
let energy = 0;
let score = 0;
let animTime = 0;
let pathSpeeds = [];
let pathOffsets = [];
let movingObjects = [];

function getPauseButton(canvas) {
    return { x: canvas.width - 120, y: 15, width: 100, height: 34 };
}

function getPathLength(points) {
    let total = 0;
    for (let i = 1; i < points.length; i++) {
        total += Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y);
    }
    return total;
}

function getPointOnPath(points, distance) {
    let remaining = Math.max(0, distance);
    for (let i = 1; i < points.length; i++) {
        const p0 = points[i - 1];
        const p1 = points[i];
        const segLen = Math.hypot(p1.x - p0.x, p1.y - p0.y);
        if (remaining <= segLen || i === points.length - 1) {
            const t = segLen > 0 ? Math.min(1, remaining / segLen) : 0;
            return {
                x: p0.x + (p1.x - p0.x) * t,
                y: p0.y + (p1.y - p0.y) * t
            };
        }
        remaining -= segLen;
    }
    return points[0];
}

export function initLevel(levelIndex, stateManager) {
    stateManager.setLevelIndex(levelIndex);
    activeLevel = getLevel(levelIndex);
    energy = activeLevel.startingEnergy;
    score = 0;
    animTime = 0;

    pathSpeeds = activeLevel.conveyorPaths.map((p) => p.speed);
    pathOffsets = activeLevel.conveyorPaths.map(() => 0);
    movingObjects = [];

    activeLevel.conveyorPaths.forEach((path, pathIndex) => {
        const totalLength = getPathLength(path.points);
        for (let i = 0; i < 2; i++) {
            movingObjects.push({
                pathIndex,
                distance: (totalLength / 2) * i,
                totalLength,
                color: path.color
            });
        }
    });

    stateManager.setState(GAME_STATES.PLAYING);
}

export function updateGameplay(deltaTime) {
    if (!activeLevel) return;
    const dt = Math.min(deltaTime, 100) * 0.001;
    animTime += dt;

    for (let i = 0; i < pathOffsets.length; i++) {
        pathOffsets[i] = (pathOffsets[i] + pathSpeeds[i] * dt * 0.5) % 24;
    }

    // Each object stays strictly on its assigned pathIndex
    for (const obj of movingObjects) {
        const speed = pathSpeeds[obj.pathIndex] ?? 95;
        obj.distance += speed * dt;
        if (obj.distance >= obj.totalLength) {
            obj.distance = obj.distance % obj.totalLength;
        }
    }
}

function drawPlayfieldFrame(ctx, canvas) {
    ctx.save();
    ctx.fillStyle = "rgba(12, 10, 29, 0.55)";
    ctx.strokeStyle = "rgba(34, 211, 238, 0.22)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(40, 84, canvas.width - 80, canvas.height - 110, 12);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
}

function drawDirectionArrow(ctx, x, y, angle, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-5, -5);
    ctx.lineTo(4, 0);
    ctx.lineTo(-5, 5);
    ctx.stroke();
    ctx.restore();
}

function drawConveyorPaths(ctx) {
    activeLevel.conveyorPaths.forEach((path, pathIndex) => {
        const pts = path.points;
        if (pts.length < 2) return;
        const currentSpeed = pathSpeeds[pathIndex] ?? path.speed;

        ctx.save();
        ctx.lineCap = "round";
        ctx.lineJoin = "round";

        // Outer track
        ctx.strokeStyle = "rgba(15, 23, 42, 0.92)";
        ctx.lineWidth = 22;
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
        ctx.stroke();

        // Animated inner rail
        ctx.strokeStyle = path.color;
        ctx.globalAlpha = 0.5;
        ctx.lineWidth = 6;
        ctx.setLineDash([12, 12]);
        ctx.lineDashOffset = -pathOffsets[pathIndex];
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
        ctx.stroke();
        ctx.restore();

        // Directional movement indicators on each segment
        for (let i = 1; i < pts.length; i++) {
            const p0 = pts[i - 1];
            const p1 = pts[i];
            const angle = Math.atan2(p1.y - p0.y, p1.x - p0.x);
            const midX = (p0.x + p1.x) / 2;
            const midY = (p0.y + p1.y) / 2;
            drawDirectionArrow(ctx, midX, midY, angle, path.color);
        }

        // Current speed badge near the start of the conveyor
        ctx.save();
        ctx.fillStyle = "rgba(15, 23, 42, 0.9)";
        ctx.strokeStyle = path.color;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(pts[0].x - 28, pts[0].y - 32, 68, 20, 6);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#f8fafc";
        ctx.font = "bold 11px system-ui, -apple-system, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(`${currentSpeed} px/s`, pts[0].x + 6, pts[0].y - 22);
        ctx.restore();
    });
}

function drawObstacles(ctx) {
    for (const obs of activeLevel.obstacles) {
        ctx.save();
        ctx.fillStyle = "rgba(127, 29, 29, 0.65)";
        ctx.strokeStyle = "#fb7185";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(obs.x, obs.y, obs.width, obs.height, 8);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#fecdd3";
        ctx.font = "bold 11px system-ui, -apple-system, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(obs.label, obs.x + obs.width / 2, obs.y + obs.height / 2);
        ctx.restore();
    }
}

function drawRheostatPoints(ctx) {
    for (let i = 0; i < activeLevel.rheostatNodes.length; i++) {
        const node = activeLevel.rheostatNodes[i];
        const speed = pathSpeeds[node.pathIndex] ?? 95;
        const speedRatio = (speed - 50) / 140;

        ctx.save();
        ctx.shadowColor = node.accent;
        ctx.shadowBlur = 12;
        ctx.fillStyle = "#161230";
        ctx.strokeStyle = node.accent;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(node.x, node.y, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Dial needle reflects current conveyor speed
        const angle = -Math.PI * 0.75 + speedRatio * Math.PI * 1.5;
        ctx.shadowBlur = 0;
        ctx.strokeStyle = "#fbbf24";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(node.x, node.y);
        ctx.lineTo(node.x + Math.cos(angle) * 12, node.y + Math.sin(angle) * 12);
        ctx.stroke();

        ctx.fillStyle = "#f8fafc";
        ctx.font = "bold 11px system-ui, -apple-system, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(node.label, node.x, node.y - 26);
        ctx.restore();
    }
}

function drawDestinations(ctx) {
    for (const dest of activeLevel.destinations) {
        const pulse = 1 + 0.12 * Math.sin(animTime * 4);
        ctx.save();
        ctx.shadowColor = "#34d399";
        ctx.shadowBlur = 14;
        ctx.strokeStyle = "#34d399";
        ctx.lineWidth = 2.5;
        ctx.fillStyle = "rgba(16, 185, 129, 0.18)";
        ctx.beginPath();
        ctx.arc(dest.x, dest.y, dest.radius * pulse, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.shadowBlur = 0;
        ctx.fillStyle = "#a7f3d0";
        ctx.font = "bold 11px system-ui, -apple-system, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(dest.label, dest.x, dest.y);
        ctx.restore();
    }
}

function drawMovingObjects(ctx) {
    for (const obj of movingObjects) {
        const path = activeLevel.conveyorPaths[obj.pathIndex];
        const pos = getPointOnPath(path.points, obj.distance);

        ctx.save();
        ctx.shadowColor = obj.color;
        ctx.shadowBlur = 14;
        ctx.fillStyle = "#f8fafc";
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, 8, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = obj.color;
        ctx.lineWidth = 2.5;
        ctx.stroke();
        ctx.restore();
    }
}

export function renderGameplay(ctx, canvas) {
    if (!activeLevel) return;

    // Top HUD bar
    ctx.save();
    ctx.fillStyle = "rgba(12, 10, 29, 0.88)";
    ctx.fillRect(0, 0, canvas.width, 64);
    ctx.strokeStyle = "rgba(34, 211, 238, 0.3)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, 64);
    ctx.lineTo(canvas.width, 64);
    ctx.stroke();

    ctx.fillStyle = "#f8fafc";
    ctx.font = "bold 18px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(activeLevel.name, 20, 32);

    ctx.fillStyle = "#fbbf24";
    ctx.font = "600 15px system-ui, -apple-system, sans-serif";
    ctx.fillText(`Energy: ${energy}   |   Score: ${score} / ${activeLevel.targetScore}`, 320, 32);
    ctx.restore();

    drawButton(ctx, getPauseButton(canvas), "Pause");

    drawPlayfieldFrame(ctx, canvas);
    drawConveyorPaths(ctx);
    drawObstacles(ctx);
    drawDestinations(ctx);
    drawRheostatPoints(ctx);
    drawMovingObjects(ctx);
}

export function handleGameplayClick(x, y, canvas, stateManager) {
    if (isPointInRect(x, y, getPauseButton(canvas))) {
        stateManager.setState(GAME_STATES.PAUSED);
        return;
    }

    if (!activeLevel) return;

    // Click a rheostat node to cycle its linked conveyor's speed
    for (const node of activeLevel.rheostatNodes) {
        if (Math.hypot(x - node.x, y - node.y) <= 24) {
            const current = pathSpeeds[node.pathIndex] ?? 95;
            const nextIndex = (SPEED_PRESETS.indexOf(current) + 1) % SPEED_PRESETS.length;
            pathSpeeds[node.pathIndex] = SPEED_PRESETS[nextIndex];
            return;
        }
    }
}
