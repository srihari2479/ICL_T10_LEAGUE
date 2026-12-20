import type { Scope } from './scope';

// FAQ accordion: one open at a time, arrow/Home/End keyboard navigation.
export function initFaq(scope: Scope) {
  const root = document.querySelector<HTMLElement>('[data-faq]');
  if (!root) return;
  const items = Array.from(root.querySelectorAll<HTMLElement>('.faq-item'));
  const questions = items.map((i) => i.querySelector<HTMLElement>('.faq-item__question')!);

  function set(item: HTMLElement, open: boolean) {
    const q = item.querySelector('.faq-item__question')!;
    item.classList.toggle('is-open', open);
    q.setAttribute('aria-expanded', open ? 'true' : 'false');
  }

  items.forEach((i) => set(i, i.classList.contains('is-open')));
  root.classList.add('faq--enhanced');

  questions.forEach((q, idx) => {
    q.addEventListener('click', () => {
      const item = items[idx];
      const open = !item.classList.contains('is-open');
      if (open) items.forEach((o) => { if (o !== item) set(o, false); });
      set(item, open);
    }, { signal: scope.signal });
    q.addEventListener('keydown', (e) => {
      let next: HTMLElement | null = null;
      switch (e.key) {
        case 'ArrowDown': next = questions[(idx + 1) % questions.length]; break;
        case 'ArrowUp': next = questions[(idx - 1 + questions.length) % questions.length]; break;
        case 'Home': next = questions[0]; break;
        case 'End': next = questions[questions.length - 1]; break;
        default: return;
      }
      e.preventDefault();
      next.focus();
    }, { signal: scope.signal });
  });

  return () => root.classList.remove('faq--enhanced');
}
