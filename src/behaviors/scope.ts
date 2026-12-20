// Small resource scope: every timer/observer/listener created by a behaviour is tracked so the
// page can tear it down cleanly on route change (mirrors iclt10.in's own helper).
export interface Scope {
  signal: AbortSignal;
  setTimeout(fn: () => void, ms: number): number;
  clearTimeout(id: number | null | undefined): void;
  setInterval(fn: () => void, ms: number): number;
  clearInterval(id: number | null | undefined): void;
  requestAnimationFrame(fn: FrameRequestCallback): number;
  cancelAnimationFrame(id: number | null | undefined): void;
  observe<T extends { disconnect(): void }>(o: T): T;
  dispose(): void;
}

export function createScope(): Scope {
  const ac = new AbortController();
  const timeouts = new Set<number>();
  const intervals = new Set<number>();
  const frames = new Set<number>();
  const observers: { disconnect(): void }[] = [];
  return {
    signal: ac.signal,
    setTimeout(fn, ms) {
      const id = window.setTimeout(() => { timeouts.delete(id); fn(); }, ms);
      timeouts.add(id);
      return id;
    },
    clearTimeout(id) { if (id != null) { window.clearTimeout(id); timeouts.delete(id); } },
    setInterval(fn, ms) { const id = window.setInterval(fn, ms); intervals.add(id); return id; },
    clearInterval(id) { if (id != null) { window.clearInterval(id); intervals.delete(id); } },
    requestAnimationFrame(fn) {
      const id = window.requestAnimationFrame((t) => { frames.delete(id); fn(t); });
      frames.add(id);
      return id;
    },
    cancelAnimationFrame(id) { if (id != null) { window.cancelAnimationFrame(id); frames.delete(id); } },
    observe(o) { observers.push(o); return o; },
    dispose() {
      ac.abort();
      timeouts.forEach((id) => window.clearTimeout(id));
      intervals.forEach((id) => window.clearInterval(id));
      frames.forEach((id) => window.cancelAnimationFrame(id));
      observers.forEach((o) => o.disconnect());
      timeouts.clear(); intervals.clear(); frames.clear(); observers.length = 0;
    },
  };
}

export const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
