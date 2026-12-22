function drawAmphitheaterArches(ctx, canvas, time) {
    const cx = canvas.width / 2;
    const cy = canvas.height * 0.92;
    const archColors = [
        "rgba(232, 121, 249, 0.08)",
        "rgba(34, 211, 238, 0.08)",
        "rgba(245, 158, 11, 0.09)"
    ];

    for (let i = 0; i < 3; i++) {
        const radius = 260 + i * 115;
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, radius, Math.PI * 1.08, Math.PI * 1.92);
        ctx.strokeStyle = archColors[i];
        ctx.lineWidth = 18;
        ctx.stroke();

        // Subtle glowing nodes along the amphitheater tiers
        const nodeCount = 7 + i * 2;
        for (let j = 0; j < nodeCount; j++) {
            const t = j / (nodeCount - 1);
            const angle = Math.PI * 1.12 + t * Math.PI * 0.76;
            const nx = cx + Math.cos(angle) * radius;
            const ny = cy + Math.sin(angle) * radius;
            const pulse = 0.45 + 0.35 * Math.sin(time * 2.2 + j + i);

            ctx.fillStyle = `rgba(251, 191, 36, ${pulse * 0.45})`;
            ctx.beginPath();
            ctx.arc(nx, ny, 3.5, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();
    }
}

function drawStageSpotlights(ctx, canvas, time) {
    const beams = [
        { x: canvas.width * 0.2, color: "rgba(34, 211, 238, 0.07)", speed: 0.7, phase: 0 },
        { x: canvas.width * 0.8, color: "rgba(232, 121, 249, 0.07)", speed: 0.6, phase: 2.1 }
    ];

    beams.forEach((beam) => {
        const sway = Math.sin(time * beam.speed + beam.phase) * 90;
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(beam.x, 0);
        ctx.lineTo(beam.x - 130 + sway, canvas.height);
        ctx.lineTo(beam.x + 130 + sway, canvas.height);
        ctx.closePath();
        ctx.fillStyle = beam.color;
        ctx.fill();
        ctx.restore();
    });
}

function drawGear(ctx, x, y, radius, teeth, angle, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.72, 0, Math.PI * 2);
    ctx.stroke();

    for (let i = 0; i < teeth; i++) {
        const a = (i / teeth) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * radius * 0.72, Math.sin(a) * radius * 0.72);
        ctx.lineTo(Math.cos(a) * radius, Math.sin(a) * radius);
        ctx.stroke();
    }

    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.25, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
}

function drawConveyorBelt(ctx, x, y, width, height, time, direction = 1) {
    ctx.save();
    ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
    ctx.strokeStyle = "rgba(34, 211, 238, 0.45)";
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.roundRect(x, y, width, height, height / 2);
    ctx.fill();
    ctx.stroke();

    // Moving chevrons/segments
    const step = 24;
    const offset = ((time * 36 * direction) % step + step) % step;
    ctx.strokeStyle = "rgba(251, 191, 36, 0.45)";
    ctx.lineWidth = 2;

    for (let sx = x + 12 + offset; sx < x + width - 12; sx += step) {
        ctx.beginPath();
        ctx.moveTo(sx - 4 * direction, y + 5);
        ctx.lineTo(sx + 4 * direction, y + height / 2);
        ctx.lineTo(sx - 4 * direction, y + height - 5);
        ctx.stroke();
    }
    ctx.restore();
}

function drawRheostatNode(ctx, x, y, radius, time, phase = 0, accent = "#22d3ee") {
    ctx.save();
    const pulse = 0.75 + 0.25 * Math.sin(time * 3 + phase);

    ctx.shadowColor = accent;
    ctx.shadowBlur = 14 * pulse;

    ctx.fillStyle = "#161230";
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Rotating dial needle
    const needleAngle = time * 1.4 + phase;
    ctx.shadowBlur = 0;
    ctx.strokeStyle = "#fbbf24";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(
        x + Math.cos(needleAngle) * (radius * 0.68),
        y + Math.sin(needleAngle) * (radius * 0.68)
    );
    ctx.stroke();

    ctx.fillStyle = "#f8fafc";
    ctx.beginPath();
    ctx.arc(x, y, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
}

function drawResonatorBars(ctx, canvas, time) {
    const barCount = 16;
    const totalWidth = 380;
    const startX = (canvas.width - totalWidth) / 2;
    const baseY = canvas.height - 14;
    const barWidth = 14;
    const gap = (totalWidth - barCount * barWidth) / (barCount - 1);

    ctx.save();
    for (let i = 0; i < barCount; i++) {
        const wave = 0.5 + 0.5 * Math.sin(time * 3.2 + i * 0.55);
        const barHeight = 10 + wave * 24;
        const bx = startX + i * (barWidth + gap);
        const by = baseY - barHeight;

        ctx.fillStyle = i % 2 === 0 ? "rgba(245, 158, 11, 0.35)" : "rgba(34, 211, 238, 0.35)";
        ctx.beginPath();
        ctx.roundRect(bx, by, barWidth, barHeight, 4);
        ctx.fill();
    }
    ctx.restore();
}

export function drawBackground(ctx, canvas, time = 0) {
    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, "#0c0a1d");
    gradient.addColorStop(0.55, "#181236");
    gradient.addColorStop(1, "#1f1646");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    drawStageSpotlights(ctx, canvas, time);
    drawAmphitheaterArches(ctx, canvas, time);

    // Decorative musical machinery (gears)
    drawGear(ctx, 72, 110, 38, 10, time * 0.5, "rgba(251, 191, 36, 0.22)");
    drawGear(ctx, 122, 148, 24, 8, -time * 0.8, "rgba(34, 211, 238, 0.22)");
    drawGear(ctx, canvas.width - 72, 110, 38, 10, -time * 0.5, "rgba(232, 121, 249, 0.22)");
    drawGear(ctx, canvas.width - 122, 148, 24, 8, time * 0.8, "rgba(251, 191, 36, 0.22)");

    // Decorative conveyor belts & rheostat nodes along the stage sides
    drawConveyorBelt(ctx, 36, canvas.height - 56, 200, 22, time, 1);
    drawConveyorBelt(ctx, canvas.width - 236, canvas.height - 56, 200, 22, time, -1);

    drawRheostatNode(ctx, 56, canvas.height - 45, 18, time, 0, "#22d3ee");
    drawRheostatNode(ctx, 216, canvas.height - 45, 18, time, 1.4, "#e879f9");
    drawRheostatNode(ctx, canvas.width - 216, canvas.height - 45, 18, time, 2.2, "#e879f9");
    drawRheostatNode(ctx, canvas.width - 56, canvas.height - 45, 18, time, 3.6, "#22d3ee");

    drawResonatorBars(ctx, canvas, time);
}

export function drawTitle(ctx, canvas, yOffset = -60, time = 0) {
    const floatY = Math.sin(time * 2.2) * 5;
    const glowPulse = 14 + Math.sin(time * 3.1) * 6;

    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    ctx.shadowColor = "rgba(34, 211, 238, 0.7)";
    ctx.shadowBlur = glowPulse;
    ctx.font = "bold 50px system-ui, -apple-system, sans-serif";
    ctx.fillStyle = "#f8fafc";
    ctx.fillText("MARIMBA RHEOSTAT", canvas.width / 2, canvas.height / 2 + yOffset + floatY);

    ctx.shadowBlur = 0;
    ctx.font = "600 15px system-ui, -apple-system, sans-serif";
    ctx.fillStyle = "#fbbf24";
    ctx.fillText("2D ARCADE STRATEGY", canvas.width / 2, canvas.height / 2 + yOffset + 40 + floatY);
    ctx.restore();
}

export function drawButton(ctx, rect, label, options = {}) {
    const {
        isHighlighted = false,
        hoverAmount = 0,
        isPressed = false
    } = typeof options === "boolean" ? { isHighlighted: options } : options;

    const scale = isPressed ? 0.96 : 1 + hoverAmount * 0.035;
    const cx = rect.x + rect.width / 2;
    const cy = rect.y + rect.height / 2;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    ctx.translate(-cx, -cy);

    ctx.fillStyle = isHighlighted
        ? hoverAmount > 0.2 ? "#06b6d4" : "#0891b2"
        : hoverAmount > 0.2 ? "rgba(36, 29, 78, 0.95)" : "rgba(22, 18, 48, 0.9)";

    ctx.strokeStyle = isHighlighted
        ? "#67e8f9"
        : hoverAmount > 0.2 ? "#22d3ee" : "rgba(148, 163, 184, 0.4)";
    ctx.lineWidth = 2;

    if (isHighlighted || hoverAmount > 0.1) {
        ctx.shadowColor = isHighlighted ? "rgba(34, 211, 238, 0.55)" : "rgba(34, 211, 238, 0.35)";
        ctx.shadowBlur = 10 + hoverAmount * 8;
    }

    ctx.beginPath();
    ctx.roundRect(rect.x, rect.y, rect.width, rect.height, 8);
    ctx.fill();
    ctx.stroke();

    ctx.shadowBlur = 0;
    ctx.fillStyle = "#f8fafc";
    ctx.font = "bold 16px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, cx, cy);
    ctx.restore();
}

export function isPointInRect(x, y, rect) {
    return (
        x >= rect.x &&
        x <= rect.x + rect.width &&
        y >= rect.y &&
        y <= rect.y + rect.height
    );
}
