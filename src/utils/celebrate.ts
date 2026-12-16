import confetti from 'canvas-confetti';

export function triggerCelebration(particleCount = 90, spread = 75): void {
  if (typeof window === 'undefined') return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  void confetti({ particleCount, spread, origin: { y: 0.6 } });
}
