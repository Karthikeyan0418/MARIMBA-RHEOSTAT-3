const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

function drawBackground() {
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

function drawTitle() {
    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    ctx.font = "bold 48px system-ui, -apple-system, sans-serif";
    ctx.fillStyle = "#f0f6fc";
    ctx.fillText("MARIMBA RHEOSTAT", canvas.width / 2, canvas.height / 2 - 16);

    ctx.font = "16px system-ui, -apple-system, sans-serif";
    ctx.fillStyle = "#8b949e";
    ctx.fillText("2D Strategy Game", canvas.width / 2, canvas.height / 2 + 28);
    ctx.restore();
}

function render() {
    drawBackground();
    drawTitle();
}

window.addEventListener("DOMContentLoaded", render);
