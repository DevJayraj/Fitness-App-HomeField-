let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return null;
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playTone(frequency: number, durationMs = 140, volume = 0.08): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(frequency, ctx.currentTime);

  gain.gain.setValueAtTime(0.0001, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(volume, ctx.currentTime + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + durationMs / 1000);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + durationMs / 1000 + 0.02);
}

export function playCountdownBeep(): void {
  playTone(520, 90, 0.06);
}

export function playWorkStartCue(): void {
  playTone(660, 120, 0.08);
  setTimeout(() => playTone(880, 180, 0.09), 130);
}

export function playRestCue(): void {
  playTone(440, 220, 0.07);
}

export function playBreathCue(phase: 'Inhale' | 'Hold' | 'Exhale' | 'Rest'): void {
  if (phase === 'Inhale') playTone(396, 180, 0.045);
  else if (phase === 'Hold') playTone(440, 120, 0.03);
  else if (phase === 'Exhale') playTone(330, 200, 0.045);
  else playTone(293, 120, 0.025);
}

export function playSessionCompleteCue(): void {
  playTone(523, 140, 0.07);
  setTimeout(() => playTone(659, 140, 0.07), 150);
  setTimeout(() => playTone(784, 280, 0.09), 300);
}
