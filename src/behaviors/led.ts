import { prefersReducedMotion, type Scope } from './scope';

// LED billboard that cycles sponsor messages while on screen.
export function initLed(scope: Scope) {
  const root = document.querySelector<HTMLElement>('[data-led-billboard]');
  if (!root) return;
  const text = root.querySelector<HTMLElement>('[data-led-text]');
  const glow = root.querySelector<HTMLElement>('[data-led-glow]');
  const caption = root.querySelector<HTMLElement>('[data-led-caption]');
  const messages = Array.from(root.querySelectorAll<HTMLElement>('[data-led-messages] li')).map((li) => ({
    board: li.getAttribute('data-board') || '',
    caption: (li.textContent || '').trim(),
  }));
  if (!text || !caption || messages.length < 2) return;
  const reduced = prefersReducedMotion();
  const delay = reduced ? 5000 : 3500;
  let idx = 0;
  let timer: number | null = null;
  let visible = !('IntersectionObserver' in window);

  function show(m: { board: string; caption: string }) {
    text!.textContent = m.board;
    if (glow) glow.textContent = m.board;
    caption!.textContent = m.caption;
  }
  function next() {
    idx = (idx + 1) % messages.length;
    if (reduced) { show(messages[idx]); return; }
    root!.classList.remove('is-on');
    root!.classList.add('is-off');
    scope.setTimeout(() => {
      show(messages[idx]);
      root!.classList.remove('is-off');
      void root!.offsetWidth;
      root!.classList.add('is-on');
    }, 300);
  }
  function sync() {
    scope.clearInterval(timer);
    timer = null;
    if (visible && !document.hidden) timer = scope.setInterval(next, delay);
  }
  show(messages[0]);
  document.addEventListener('visibilitychange', sync, { signal: scope.signal });
  if (!visible) {
    const io = scope.observe(new IntersectionObserver((e) => { visible = e[0].isIntersecting; sync(); }, { threshold: 0.2 }));
    io.observe(root);
  }
  sync();
}
