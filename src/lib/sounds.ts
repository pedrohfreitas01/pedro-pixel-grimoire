import type { Action } from "@/lib/quest-game";

function createAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  try {
    return new AudioCtx();
  } catch {
    return null;
  }
}

function scheduleClose(ctx: AudioContext, delayMs: number) {
  window.setTimeout(() => {
    void ctx.close().catch(() => {});
  }, delayMs);
}

/** Splash / bolha suave 8-bit para "Beber Água (+500 ml)". */
export function playWaterSound() {
  try {
    const ctx = createAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const bubbles = [
      { start: 0, from: 360, to: 740, dur: 0.085, vol: 0.06 },
      { start: 0.075, from: 520, to: 1040, dur: 0.095, vol: 0.05 },
    ];

    for (const b of bubbles) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(b.from, now + b.start);
      osc.frequency.exponentialRampToValueAtTime(b.to, now + b.start + b.dur);

      gain.gain.setValueAtTime(0.001, now + b.start);
      gain.gain.linearRampToValueAtTime(b.vol, now + b.start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + b.start + b.dur);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + b.start);
      osc.stop(now + b.start + b.dur + 0.01);
    }

    scheduleClose(ctx, 260);
  } catch {
    /* Áudio opcional */
  }
}

/** Som rítmico de pulo 8-bit para "Pular Corda". */
export function playCardioSound() {
  try {
    const ctx = createAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const hops = [
      { start: 0, from: 280, to: 580, dur: 0.075 },
      { start: 0.09, from: 350, to: 740, dur: 0.085 },
    ];

    for (const h of hops) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "square";
      osc.frequency.setValueAtTime(h.from, now + h.start);
      osc.frequency.exponentialRampToValueAtTime(h.to, now + h.start + h.dur);

      gain.gain.setValueAtTime(0.035, now + h.start);
      gain.gain.exponentialRampToValueAtTime(0.001, now + h.start + h.dur);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + h.start);
      osc.stop(now + h.start + h.dur + 0.01);
    }

    scheduleClose(ctx, 260);
  } catch {
    /* Áudio opcional */
  }
}

/** Batida metálica/grave curta para "Musculação". */
export function playStrengthSound() {
  try {
    const ctx = createAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Impacto grave
    const bass = ctx.createOscillator();
    const bassGain = ctx.createGain();
    bass.type = "triangle";
    bass.frequency.setValueAtTime(150, now);
    bass.frequency.exponentialRampToValueAtTime(52, now + 0.14);
    bassGain.gain.setValueAtTime(0.11, now);
    bassGain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    bass.connect(bassGain);
    bassGain.connect(ctx.destination);
    bass.start(now);
    bass.stop(now + 0.16);

    // Clique metálico curto (anilha)
    const clang = ctx.createOscillator();
    const clangGain = ctx.createGain();
    clang.type = "square";
    clang.frequency.setValueAtTime(420, now);
    clang.frequency.exponentialRampToValueAtTime(190, now + 0.06);
    clangGain.gain.setValueAtTime(0.03, now);
    clangGain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
    clang.connect(clangGain);
    clangGain.connect(ctx.destination);
    clang.start(now);
    clang.stop(now + 0.07);

    scheduleClose(ctx, 240);
  } catch {
    /* Áudio opcional */
  }
}

/** Acordezinho calmo de descanso / lullaby curta para "Sono Bom". */
export function playSleepSound() {
  try {
    const ctx = createAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Arpejo calmo C5 -> E5 -> G5 -> C6
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      const start = now + i * 0.085;
      const dur = i === notes.length - 1 ? 0.24 : 0.14;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.055, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, start + dur);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + dur + 0.01);
    });

    scheduleClose(ctx, 600);
  } catch {
    /* Áudio opcional */
  }
}

export function playActionSound(action: Action) {
  if (action === "water") playWaterSound();
  else if (action === "cardio") playCardioSound();
  else if (action === "strength") playStrengthSound();
  else if (action === "sleep") playSleepSound();
}
