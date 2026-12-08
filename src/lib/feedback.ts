let audioContext: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!audioContext) audioContext = new Ctor();
  return audioContext;
}

/** Короткий мягкий сигнал окончания отдыха. Не бросает исключений, если звук недоступен. */
export function playRestDoneSound(): void {
  try {
    const context = getAudioContext();
    if (!context) return;
    if (context.state === 'suspended') void context.resume();
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    const now = context.currentTime;
    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(660, now);
    oscillator.frequency.setValueAtTime(880, now + 0.12);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.12, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.32);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(now);
    oscillator.stop(now + 0.34);
  } catch {
    // Звук — необязательная подсказка; тренировка не должна ломаться без него.
  }
}

/** Короткая вибрация. Игнорируется на устройствах без поддержки. */
export function vibrate(pattern: number | number[] = 80): void {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(pattern);
    }
  } catch {
    // Вибрация — необязательная подсказка.
  }
}

export function restDoneFeedback(settings: { sound: boolean; vibration: boolean }): void {
  if (settings.vibration) vibrate([90, 60, 90]);
  if (settings.sound) playRestDoneSound();
}
