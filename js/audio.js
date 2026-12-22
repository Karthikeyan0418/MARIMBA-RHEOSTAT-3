let audioCtx = null;
let masterVolume = 0.7;
let isMuted = false;

function getContext() {
    if (isMuted || masterVolume <= 0) return null;
    try {
        if (!audioCtx) {
            const Ctx = window.AudioContext || window.webkitAudioContext;
            if (Ctx) audioCtx = new Ctx();
        }
        if (audioCtx && audioCtx.state === "suspended") {
            audioCtx.resume();
        }
        return audioCtx;
    } catch {
        return null;
    }
}

function playNote(freq, duration, type = "sine", gainLevel = 0.12, delay = 0) {
    const ctx = getContext();
    if (!ctx) return;
    const start = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(gainLevel * masterVolume, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + duration);
}

export function setVolume(vol) {
    masterVolume = Math.max(0, Math.min(1, vol));
}

export function getVolume() {
    return masterVolume;
}

export function toggleMute() {
    isMuted = !isMuted;
    return isMuted;
}

export function getMuted() {
    return isMuted;
}

export function playRheostatSound(resistance = 50) {
    const freq = 260 + (100 - resistance) * 2.4;
    playNote(freq, 0.08, "triangle", 0.09);
}

export function playDeliverySound() {
    playNote(523.25, 0.14, "triangle", 0.11, 0);
    playNote(659.25, 0.18, "triangle", 0.11, 0.07);
}

export function playCollisionSound() {
    playNote(140, 0.32, "sawtooth", 0.16, 0);
    playNote(98, 0.35, "square", 0.1, 0.05);
}

export function playTideSound(isFlood) {
    playNote(isFlood ? 392 : 311.13, 0.22, "sine", 0.09, 0);
}

export function playDampenerSound() {
    playNote(196, 0.15, "sine", 0.07, 0);
}

export function playVictorySound() {
    playNote(523.25, 0.16, "triangle", 0.12, 0);
    playNote(659.25, 0.16, "triangle", 0.12, 0.1);
    playNote(783.99, 0.28, "triangle", 0.14, 0.2);
}
