export function drawBackground(ctx, canvas) {
    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, "#141b24");
    gradient.addColorStop(1, "#0b1017");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle strategic grid
    ctx.strokeStyle = "rgba(88, 166, 255, 0.08)";
    ctx.lineWidth = 1;
    const gridSize = 40;

    for (let x = gridSize; x < canvas.width; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
    }

    for (let y = gridSize; y < canvas.height; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
    }
}

export function drawTitle(ctx, canvas, yOffset = -60) {
    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    ctx.font = "bold 48px system-ui, -apple-system, sans-serif";
    ctx.fillStyle = "#f0f6fc";
    ctx.fillText("MARIMBA RHEOSTAT", canvas.width / 2, canvas.height / 2 + yOffset);

    ctx.font = "16px system-ui, -apple-system, sans-serif";
    ctx.fillStyle = "#8b949e";
    ctx.fillText("2D Strategy Game", canvas.width / 2, canvas.height / 2 + yOffset + 40);
    ctx.restore();
}

export function drawButton(ctx, rect, label, isHighlighted = false) {
    ctx.save();
    ctx.fillStyle = isHighlighted ? "#238636" : "#21262d";
    ctx.strokeStyle = isHighlighted ? "#3fb950" : "#30363d";
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.roundRect(rect.x, rect.y, rect.width, rect.height, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#f0f6fc";
    ctx.font = "bold 16px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, rect.x + rect.width / 2, rect.y + rect.height / 2);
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
