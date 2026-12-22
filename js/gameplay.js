import { GAME_STATES } from "./state.js";
import { getLevel } from "./levels.js";
import { drawButton, isPointInRect } from "./renderer.js";
import { gameSettings } from "./menu.js";

let audioCtx = null;

function playTone(freq, duration, type = "sine", volume = 0.12) {
    if (!gameSettings.soundEffects) return;
    try {
        if (!audioCtx) {
            const Ctx = window.AudioContext || window.webkitAudioContext;
            if (Ctx) audioCtx = new Ctx();
        }
        if (!audioCtx) return;
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
        gain.gain.setValueAtTime(volume, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + duration);
    } catch {
        // Ignore audio errors if blocked by browser autoplay policy
    }
}

let activeLevel = null;
let energy = 0;
let score = 0;
let deliveredCount = 0;
let levelTimeRemaining = 90;
let hudMessage = "";
let hudMessageTimer = 0;
let animTime = 0;
let spawnTimer = 0;
let tideTimer = 0;
let tideDirection = 1; // Smoothly interpolated between -1 and 1
let targetTideDirection = 1; // 1 = FLOOD (forward), -1 = EBB (reverse)
let tideGraceTimer = 0;
let pathSpeeds = [];
let pathOffsets = [];
let nodeResistances = [];
let selectedNodeIndex = 0;
let draggingNodeIndex = -1;
let dragStartY = 0;
let dragStartResistance = 50;
let pulseEffects = [];
let movingObjects = [];

function getPauseButton(canvas) {
    return { x: canvas.width - 120, y: 15, width: 100, height: 34 };
}

function resistanceToSpeed(resistance) {
    const clamped = Math.max(0, Math.min(100, resistance));
    return Math.round(200 - clamped * 1.5);
}

function speedToResistance(speed) {
    return Math.max(0, Math.min(100, Math.round((200 - speed) / 1.5)));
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

function spawnRheostatPulse(node) {
    pulseEffects.push({
        x: node.x,
        y: node.y,
        color: node.accent,
        age: 0,
        duration: 0.45
    });
}

function showHudMessage(msg, duration = 2.0) {
    hudMessage = msg;
    hudMessageTimer = duration;
}

function setNodeResistance(nodeIndex, newResistance) {
    if (!activeLevel || nodeIndex < 0 || nodeIndex >= activeLevel.rheostatNodes.length) return;
    const clamped = Math.max(0, Math.min(100, Math.round(newResistance)));
    if (nodeResistances[nodeIndex] === clamped) return;

    nodeResistances[nodeIndex] = clamped;
    const node = activeLevel.rheostatNodes[nodeIndex];
    pathSpeeds[node.pathIndex] = resistanceToSpeed(clamped);
    spawnRheostatPulse(node);
}

export function initLevel(levelIndex, stateManager) {
    stateManager.setLevelIndex(levelIndex);
    activeLevel = getLevel(levelIndex);
    energy = activeLevel.startingEnergy;
    score = 0;
    deliveredCount = 0;
    levelTimeRemaining = 90;
    hudMessage = `${activeLevel.name} — Ready!`;
    hudMessageTimer = 2.2;
    animTime = 0;
    spawnTimer = 0;
    tideTimer = 0;
    tideDirection = 1;
    targetTideDirection = 1;
    tideGraceTimer = 0;
    selectedNodeIndex = 0;
    draggingNodeIndex = -1;
    pulseEffects = [];

    pathSpeeds = activeLevel.conveyorPaths.map((p) => p.speed);
    pathOffsets = activeLevel.conveyorPaths.map(() => 0);
    nodeResistances = activeLevel.rheostatNodes.map((n) =>
        speedToResistance(pathSpeeds[n.pathIndex] ?? 95)
    );

    movingObjects = [];
    activeLevel.conveyorPaths.forEach((path, pathIndex) => {
        const totalLength = getPathLength(path.points);
        movingObjects.push({
            pathIndex,
            distance: 0,
            totalLength,
            color: path.color,
            spawnAge: 0
        });
    });

    stateManager.setState(GAME_STATES.PLAYING);
}

function getObstacleState(obs) {
    if (!obs.cycleDuration) {
        return { isActive: true, isWarning: false };
    }
    const cyclePos = (animTime + (obs.phaseOffset || 0)) % obs.cycleDuration;
    const isActive = cyclePos < obs.activeDuration;
    const warningStart = obs.cycleDuration - (obs.warningDuration || 1.2);
    const isWarning = !isActive && cyclePos >= warningStart;
    return { isActive, isWarning };
}

export function getScoreSummary() {
    return { score, deliveredCount };
}

export function updateGameplay(deltaTime, stateManager) {
    if (!activeLevel) return;
    const dt = Math.min(deltaTime, 100) * 0.001;
    animTime += dt;
    spawnTimer += dt;
    levelTimeRemaining = Math.max(0, levelTimeRemaining - dt);
    if (hudMessageTimer > 0) {
        hudMessageTimer = Math.max(0, hudMessageTimer - dt);
    }

    if (levelTimeRemaining <= 0 && stateManager) {
        playTone(140, 0.35, "sawtooth", 0.16);
        stateManager.setState(GAME_STATES.GAME_OVER);
        return;
    }

    if (activeLevel.hasTides) {
        tideTimer += dt;
        const interval = activeLevel.tideInterval || 6;
        if (tideTimer >= interval) {
            tideTimer -= interval;
            targetTideDirection *= -1;
            tideGraceTimer = 0.45;
            showHudMessage(
                targetTideDirection === 1 ? "Tide Reversed: FLOOD →" : "Tide Reversed: ← EBB",
                1.8
            );
            playTone(targetTideDirection === 1 ? 440 : 330, 0.2, "sine", 0.08);
        }
        // Smoothly transition tideDirection toward targetTideDirection
        const step = dt * 3.0;
        if (tideDirection < targetTideDirection) {
            tideDirection = Math.min(targetTideDirection, tideDirection + step);
        } else if (tideDirection > targetTideDirection) {
            tideDirection = Math.max(targetTideDirection, tideDirection - step);
        }
        if (tideGraceTimer > 0) {
            tideGraceTimer = Math.max(0, tideGraceTimer - dt);
        }
    }

    if (spawnTimer >= 2.4 && movingObjects.length < activeLevel.conveyorPaths.length * 4) {
        spawnTimer = 0;
        activeLevel.conveyorPaths.forEach((path, pathIndex) => {
            movingObjects.push({
                pathIndex,
                distance: 0,
                totalLength: getPathLength(path.points),
                color: path.color,
                spawnAge: 0
            });
        });
    }

    let activeDampenerCount = 0;
    for (const obs of activeLevel.obstacles) {
        if (obs.cycleDuration && getObstacleState(obs).isActive) {
            activeDampenerCount++;
        }
    }
    const dampenerFactor = activeDampenerCount > 0 ? 0.72 : 1;

    for (let i = 0; i < pathOffsets.length; i++) {
        pathOffsets[i] = (pathOffsets[i] + pathSpeeds[i] * dampenerFactor * tideDirection * dt * 0.5) % 24;
    }

    const nextObjects = [];
    for (const obj of movingObjects) {
        const speed = (pathSpeeds[obj.pathIndex] ?? 95) * dampenerFactor;
        obj.spawnAge = Math.min(0.3, (obj.spawnAge ?? 0.3) + dt);
        obj.distance += speed * tideDirection * dt;

        if (obj.distance < 0) {
            obj.distance = 0;
        }

        const path = activeLevel.conveyorPaths[obj.pathIndex];
        const pos = getPointOnPath(path.points, obj.distance);

        // Accurate circle-vs-rectangle collision detection against active obstacles
        if (tideGraceTimer <= 0) {
            for (const obs of activeLevel.obstacles) {
                const { isActive } = getObstacleState(obs);
                if (!isActive) continue;
                const closestX = Math.max(obs.x, Math.min(pos.x, obs.x + obs.width));
                const closestY = Math.max(obs.y, Math.min(pos.y, obs.y + obs.height));
                if (Math.hypot(pos.x - closestX, pos.y - closestY) <= 8) {
                    playTone(140, 0.35, "sawtooth", 0.16);
                    pulseEffects.push({
                        x: pos.x,
                        y: pos.y,
                        color: "#fb7185",
                        age: 0,
                        duration: 0.5
                    });
                    if (stateManager) {
                        stateManager.setState(GAME_STATES.GAME_OVER);
                    }
                    return;
                }
            }
        }

        if (obj.distance >= obj.totalLength) {
            const endPos = path.points[path.points.length - 1];
            const deliveredDest = activeLevel.destinations.find(
                (d) => Math.hypot(endPos.x - d.x, endPos.y - d.y) <= d.radius + 16
            );

            if (deliveredDest) {
                deliveredCount += 1;
                score += 10;
                showHudMessage("Orb Delivered! +10", 1.2);
                playTone(587.33, 0.18, "triangle", 0.1);
                pulseEffects.push({
                    x: deliveredDest.x,
                    y: deliveredDest.y,
                    color: "#34d399",
                    age: 0,
                    duration: 0.45
                });
                obj.distance = 0;
                obj.spawnAge = 0;
                nextObjects.push(obj);

                if (score >= activeLevel.targetScore && stateManager) {
                    playTone(783.99, 0.3, "triangle", 0.14);
                    stateManager.setState(GAME_STATES.VICTORY);
                    return;
                }
            } else {
                obj.distance = obj.distance % obj.totalLength;
                nextObjects.push(obj);
            }
        } else {
            nextObjects.push(obj);
        }
    }
    movingObjects = nextObjects;

    pulseEffects = pulseEffects.filter((p) => {
        p.age += dt;
        return p.age < p.duration;
    });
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

        ctx.strokeStyle = "rgba(15, 23, 42, 0.92)";
        ctx.lineWidth = 22;
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
        ctx.stroke();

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

        for (let i = 1; i < pts.length; i++) {
            const p0 = pts[i - 1];
            const p1 = pts[i];
            const baseAngle = Math.atan2(p1.y - p0.y, p1.x - p0.x);
            const angle = tideDirection === 1 ? baseAngle : baseAngle + Math.PI;
            drawDirectionArrow(ctx, (p0.x + p1.x) / 2, (p0.y + p1.y) / 2, angle, path.color);
        }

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
        const { isActive, isWarning } = getObstacleState(obs);

        // Check if any moving object is approaching this obstacle
        let isNearDanger = false;
        if (isActive) {
            for (const obj of movingObjects) {
                const path = activeLevel.conveyorPaths[obj.pathIndex];
                const pos = getPointOnPath(path.points, obj.distance);
                const closestX = Math.max(obs.x, Math.min(pos.x, obs.x + obs.width));
                const closestY = Math.max(obs.y, Math.min(pos.y, obs.y + obs.height));
                if (Math.hypot(pos.x - closestX, pos.y - closestY) <= 55) {
                    isNearDanger = true;
                    break;
                }
            }
        }

        ctx.save();
        if (isNearDanger || isWarning) {
            ctx.shadowColor = "#fbbf24";
            ctx.shadowBlur = 14 + Math.sin(animTime * 12) * 6;
        }
        ctx.fillStyle = isActive
            ? "rgba(127, 29, 29, 0.72)"
            : isWarning
                ? "rgba(120, 53, 15, 0.55)"
                : "rgba(30, 41, 59, 0.4)";
        ctx.strokeStyle = isNearDanger || isWarning
            ? "#fbbf24"
            : isActive
                ? "#fb7185"
                : "rgba(148, 163, 184, 0.4)";
        ctx.lineWidth = isNearDanger || isWarning ? 3 : 2;
        ctx.beginPath();
        ctx.roundRect(obs.x, obs.y, obs.width, obs.height, 8);
        ctx.fill();
        ctx.stroke();

        ctx.shadowBlur = 0;
        ctx.fillStyle = isActive ? "#fecdd3" : "#cbd5e1";
        ctx.font = "bold 11px system-ui, -apple-system, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(obs.label, obs.x + obs.width / 2, obs.y + obs.height / 2);

        if (isWarning) {
            ctx.fillStyle = "#fbbf24";
            ctx.fillText("CHARGING!", obs.x + obs.width / 2, obs.y - 10);
        } else if (isNearDanger) {
            ctx.fillStyle = "#fbbf24";
            ctx.fillText("WARNING!", obs.x + obs.width / 2, obs.y - 10);
        } else if (obs.cycleDuration && isActive) {
            ctx.fillStyle = "#fb7185";
            ctx.fillText("DAMPENING", obs.x + obs.width / 2, obs.y - 10);
        }
        ctx.restore();
    }
}

function drawRheostatPoints(ctx) {
    for (let i = 0; i < activeLevel.rheostatNodes.length; i++) {
        const node = activeLevel.rheostatNodes[i];
        const resistance = nodeResistances[i] ?? 50;
        const speed = pathSpeeds[node.pathIndex] ?? 95;
        const speedRatio = (speed - 50) / 150;
        const isSelected = i === selectedNodeIndex;

        ctx.save();
        if (isSelected) {
            ctx.strokeStyle = "#fbbf24";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(node.x, node.y, 24, 0, Math.PI * 2);
            ctx.stroke();
        }

        ctx.shadowColor = node.accent;
        ctx.shadowBlur = isSelected ? 18 : 12;
        ctx.fillStyle = "#161230";
        ctx.strokeStyle = node.accent;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(node.x, node.y, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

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
        ctx.fillText(`${node.label}: ${resistance}Ω`, node.x, node.y - 28);
        ctx.restore();
    }

    for (const pulse of pulseEffects) {
        const t = pulse.age / pulse.duration;
        ctx.save();
        ctx.strokeStyle = pulse.color;
        ctx.globalAlpha = 1 - t;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(pulse.x, pulse.y, 18 + t * 24, 0, Math.PI * 2);
        ctx.stroke();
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
        const spawnScale = Math.min(1, (obj.spawnAge ?? 0.3) / 0.3);

        ctx.save();
        ctx.shadowColor = obj.color;
        ctx.shadowBlur = 14 * spawnScale;
        ctx.fillStyle = "#f8fafc";
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, 8 * spawnScale, 0, Math.PI * 2);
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
    ctx.fillStyle = "rgba(12, 10, 29, 0.92)";
    ctx.fillRect(0, 0, canvas.width, 64);
    ctx.strokeStyle = "rgba(34, 211, 238, 0.35)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, 64);
    ctx.lineTo(canvas.width, 64);
    ctx.stroke();

    ctx.fillStyle = "#f8fafc";
    ctx.font = "bold 17px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(activeLevel.name, 18, 22);

    // Progress bar toward targetScore
    const progress = Math.min(1, score / activeLevel.targetScore);
    ctx.fillStyle = "rgba(30, 41, 59, 0.9)";
    ctx.beginPath();
    ctx.roundRect(18, 38, 180, 10, 5);
    ctx.fill();
    ctx.fillStyle = "#34d399";
    ctx.beginPath();
    ctx.roundRect(18, 38, 180 * progress, 10, 5);
    ctx.fill();

    ctx.fillStyle = "#fbbf24";
    ctx.font = "600 14px system-ui, -apple-system, sans-serif";
    ctx.fillText(
        `Score: ${score}/${activeLevel.targetScore}   |   Delivered: ${deliveredCount}   |   Time: ${Math.ceil(levelTimeRemaining)}s`,
        220,
        22
    );

    const selNode = activeLevel.rheostatNodes[selectedNodeIndex];
    if (selNode) {
        const selRes = nodeResistances[selectedNodeIndex] ?? 50;
        const selSpd = pathSpeeds[selNode.pathIndex] ?? 95;
        ctx.fillStyle = "#67e8f9";
        ctx.font = "13px system-ui, -apple-system, sans-serif";
        ctx.fillText(`Selected ${selNode.label}: ${selRes}Ω (${selSpd} px/s)`, 220, 44);
    }
    ctx.restore();

    drawButton(ctx, getPauseButton(canvas), "Pause");

    drawPlayfieldFrame(ctx, canvas);
    drawConveyorPaths(ctx);
    drawObstacles(ctx);
    drawDestinations(ctx);
    drawRheostatPoints(ctx);
    drawMovingObjects(ctx);

    if (hudMessageTimer > 0 && hudMessage) {
        ctx.save();
        ctx.globalAlpha = Math.min(1, hudMessageTimer);
        ctx.fillStyle = "rgba(15, 23, 42, 0.9)";
        ctx.strokeStyle = "#fbbf24";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(canvas.width / 2 - 140, canvas.height - 76, 280, 28, 8);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#fef08a";
        ctx.font = "bold 13px system-ui, -apple-system, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(hudMessage, canvas.width / 2, canvas.height - 62);
        ctx.restore();
    }

    if (activeLevel.hasTides) {
        const isFlood = targetTideDirection === 1;
        const interval = activeLevel.tideInterval || 6;
        const remaining = Math.max(0, interval - tideTimer);
        const progress = Math.min(1, tideTimer / interval);
        const label = isFlood
            ? `TIDE: FLOOD → (${remaining.toFixed(1)}s)`
            : `TIDE: ← EBB (${remaining.toFixed(1)}s)`;

        ctx.save();
        ctx.fillStyle = "rgba(15, 23, 42, 0.9)";
        ctx.strokeStyle = isFlood ? "#22d3ee" : "#e879f9";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(canvas.width / 2 - 105, 94, 210, 32, 8);
        ctx.fill();
        ctx.stroke();

        // Countdown progress bar
        ctx.fillStyle = isFlood ? "rgba(34, 211, 238, 0.25)" : "rgba(232, 121, 249, 0.25)";
        ctx.beginPath();
        ctx.roundRect(canvas.width / 2 - 101, 118, 202 * (1 - progress), 4, 2);
        ctx.fill();

        ctx.fillStyle = isFlood ? "#67e8f9" : "#f0abfc";
        ctx.font = "bold 12px system-ui, -apple-system, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(label, canvas.width / 2, 107);
        ctx.restore();
    }

    if (activeLevel.id === 1) {
        ctx.save();
        ctx.textAlign = "center";
        ctx.fillStyle = "#cbd5e1";
        ctx.font = "14px system-ui, -apple-system, sans-serif";
        ctx.fillText(activeLevel.description, canvas.width / 2, canvas.height - 42);
        ctx.restore();
    }
}

export function handleGameplayMouseDown(x, y) {
    if (!activeLevel) return;
    for (let i = 0; i < activeLevel.rheostatNodes.length; i++) {
        const node = activeLevel.rheostatNodes[i];
        if (Math.hypot(x - node.x, y - node.y) <= 24) {
            selectedNodeIndex = i;
            draggingNodeIndex = i;
            dragStartY = y;
            dragStartResistance = nodeResistances[i] ?? 50;
            return;
        }
    }
}

export function handleGameplayMouseMove(_x, y) {
    if (draggingNodeIndex < 0) return;
    const deltaY = y - dragStartY;
    setNodeResistance(draggingNodeIndex, dragStartResistance + deltaY * 0.6);
}

export function handleGameplayMouseUp() {
    draggingNodeIndex = -1;
}

export function handleGameplayKeyDown(event) {
    if (!activeLevel || activeLevel.rheostatNodes.length === 0) return;

    if (event.key === "Tab") {
        event.preventDefault();
        selectedNodeIndex = (selectedNodeIndex + 1) % activeLevel.rheostatNodes.length;
        return;
    }

    const num = parseInt(event.key, 10);
    if (num >= 1 && num <= activeLevel.rheostatNodes.length) {
        selectedNodeIndex = num - 1;
        return;
    }

    const current = nodeResistances[selectedNodeIndex] ?? 50;
    if (event.key === "ArrowUp" || event.key === "ArrowRight" || event.key === "+" || event.key === "w") {
        setNodeResistance(selectedNodeIndex, current - 5);
    } else if (event.key === "ArrowDown" || event.key === "ArrowLeft" || event.key === "-" || event.key === "s") {
        setNodeResistance(selectedNodeIndex, current + 5);
    }
}

export function handleGameplayClick(x, y, canvas, stateManager) {
    if (isPointInRect(x, y, getPauseButton(canvas))) {
        stateManager.setState(GAME_STATES.PAUSED);
    }
}
