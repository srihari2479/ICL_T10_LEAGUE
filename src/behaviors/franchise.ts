import { prefersReducedMotion, type Scope } from './scope';

// Expanding package cards: hover (debounced), focus or click activates a card.
export function initPackages(scope: Scope) {
  const root = document.querySelector<HTMLElement>('[data-package-cards]');
  if (!root) return;
  const cards = Array.from(root.querySelectorAll<HTMLElement>('.package-card'));
  if (!cards.length) return;
  let timer: number | null = null;
  let lockUntil = 0;

  function activate(card: HTMLElement | null) {
    if (!card || card.classList.contains('is-active')) return;
    cards.forEach((c) => c.classList.toggle('is-active', c === card));
    lockUntil = Date.now() + 600;
  }
  const hovered = () => root!.querySelector<HTMLElement>('.package-card:hover');

  cards.forEach((card) => {
    card.addEventListener('pointerenter', (ev) => {
      if (ev.pointerType === 'mouse' || ev.pointerType === 'pen') {
        (function tick() {
          scope.clearTimeout(timer);
          const wait = Math.max(110, lockUntil - Date.now());
          timer = scope.setTimeout(() => {
            const h = hovered();
            if (h) { activate(h); if (hovered() !== h) tick(); }
          }, wait);
        })();
      }
    }, { signal: scope.signal });
    card.addEventListener('focus', () => activate(card), { signal: scope.signal });
    card.addEventListener('click', () => { scope.clearTimeout(timer); activate(card); }, { signal: scope.signal });
  });
  root.addEventListener('pointerleave', () => scope.clearTimeout(timer), { signal: scope.signal });
  root.addEventListener('keydown', (ev) => {
    const i = cards.indexOf(document.activeElement as HTMLElement);
    if (i === -1) return;
    let next: HTMLElement | null = null;
    if (ev.key === 'ArrowRight') next = cards[(i + 1) % cards.length];
    if (ev.key === 'ArrowLeft') next = cards[(i - 1 + cards.length) % cards.length];
    if (next) { ev.preventDefault(); next.focus(); }
  }, { signal: scope.signal });
}

// "Choose your city" slots: multi-select persisted in sessionStorage for the enquiry form.
export function initCitySlots(scope: Scope) {
  const root = document.querySelector<HTMLElement>('[data-city-slots]');
  if (!root) return;
  const KEY = 'icl-t10-franchises';
  const slots = Array.from(root.querySelectorAll<HTMLElement>('.city-slot'));
  const status = document.querySelector<HTMLElement>('[data-city-status]');
  try {
    const saved: string[] = JSON.parse(window.sessionStorage.getItem(KEY) || '[]');
    slots.forEach((s) => { if (saved.indexOf(s.getAttribute('data-city') || '') !== -1) s.setAttribute('aria-pressed', 'true'); });
  } catch { /* ignore */ }

  slots.forEach((slot) => {
    slot.addEventListener('click', () => {
      const on = slot.getAttribute('aria-pressed') !== 'true';
      slot.setAttribute('aria-pressed', on ? 'true' : 'false');
      const selected = slots.filter((s) => s.getAttribute('aria-pressed') === 'true').map((s) => s.getAttribute('data-city') || '');
      try { window.sessionStorage.setItem(KEY, JSON.stringify(selected)); } catch { /* ignore */ }
      document.dispatchEvent(new CustomEvent('icl-t10:franchises-change', { detail: { cities: selected } }));
      if (status) {
        status.textContent = slot.getAttribute('data-city') + (on ? ' added to' : ' removed from') + ' your enquiry. ' +
          (selected.length ? 'Selected: ' + selected.join(', ') + '.' : 'No cities selected.');
      }
    }, { signal: scope.signal });
  });
}

// Player-role tabs with an auto-advancing progress bar (paused on hover/focus, stops after interaction).
export function initRoles(scope: Scope) {
  const root = document.querySelector<HTMLElement>('[data-roles]');
  if (!root) return;
  const tabs = Array.from(root.querySelectorAll<HTMLElement>('[role="tab"]'));
  const panels = tabs.map((t) => document.getElementById(t.getAttribute('aria-controls') || ''));
  if (tabs.length < 2 || panels.indexOf(null) !== -1) return;
  let autoplay = !prefersReducedMotion();
  let idx = 0, hovered = false, focused = false, visible = false;

  function show(i: number, focus: boolean) {
    idx = (i + tabs.length) % tabs.length;
    tabs.forEach((t, k) => {
      const on = k === idx;
      t.classList.toggle('is-active', on);
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.setAttribute('tabindex', on ? '0' : '-1');
      panels[k]!.classList.toggle('is-active', on);
      if (on) panels[k]!.removeAttribute('hidden'); else panels[k]!.setAttribute('hidden', '');
    });
    if (focus) tabs[idx].focus();
    const prog = tabs[idx].querySelector<HTMLElement>('.franchise-roles__progress');
    if (prog) { prog.style.animation = 'none'; void prog.offsetWidth; prog.style.animation = ''; }
  }
  function sync() {
    const play = autoplay && visible;
    root!.classList.toggle('is-playing', play);
    root!.classList.toggle('is-paused', play && (hovered || focused));
  }

  tabs.forEach((t, k) => {
    t.querySelector('.franchise-roles__progress')!.addEventListener('animationend', () => {
      if (autoplay && k === idx) show(idx + 1, false);
    }, { signal: scope.signal });
    t.addEventListener('click', () => { autoplay = false; show(k, false); sync(); }, { signal: scope.signal });
    t.addEventListener('keydown', (e) => {
      let n: number | null = null;
      if (e.key === 'ArrowRight') n = idx + 1;
      if (e.key === 'ArrowLeft') n = idx - 1;
      if (e.key === 'Home') n = 0;
      if (e.key === 'End') n = tabs.length - 1;
      if (n !== null) { e.preventDefault(); autoplay = false; show(n, true); sync(); }
    }, { signal: scope.signal });
  });
  root.addEventListener('mouseenter', () => { hovered = true; sync(); }, { signal: scope.signal });
  root.addEventListener('mouseleave', () => { hovered = false; sync(); }, { signal: scope.signal });
  root.addEventListener('focusin', () => { focused = true; sync(); }, { signal: scope.signal });
  root.addEventListener('focusout', (e) => {
    if (!root.contains((e as FocusEvent).relatedTarget as Node)) { focused = false; sync(); }
  }, { signal: scope.signal });
  if ('IntersectionObserver' in window) {
    const io = scope.observe(new IntersectionObserver((e) => { visible = e[0].isIntersecting; sync(); }, { threshold: 0.35 }));
    io.observe(root);
  } else visible = true;
  show(0, false);
  sync();
}

// Season "journey" month carousel that rotates a cricket ball around a dial.
export function initJourney(scope: Scope) {
  const root = document.querySelector<HTMLElement>('[data-journey]');
  if (!root) return;
  const wrap = root.closest<HTMLElement>('.journey')!;
  const months = Array.from(root.querySelectorAll<HTMLElement>('.journey__month'));
  const panels = months.map((m) => document.getElementById(m.getAttribute('aria-controls') || ''));
  const n = months.length;
  if (n < 2 || panels.indexOf(null) !== -1) return;
  const reduced = prefersReducedMotion();
  let cur = 0, turn = 0;
  let timer: number | null = null;
  let visible = !('IntersectionObserver' in window);
  let kbFocus = false;

  function go(target: number, focus: boolean) {
    target = (target + n) % n;
    if (target === cur) return;
    const dir = (target - cur + n) % n;
    months.forEach((m, k) => {
      const oldSlot = (k - cur + n) % n;
      const newSlot = (k - target + n) % n;
      if (newSlot > oldSlot && !reduced) {
        m.setAttribute('data-slot', 'exit');
        scope.setTimeout(() => {
          m.classList.add('is-instant');
          m.setAttribute('data-slot', 'enter');
          void m.offsetWidth;
          m.classList.remove('is-instant');
          m.setAttribute('data-slot', String(newSlot));
        }, 420);
      } else m.setAttribute('data-slot', String(newSlot));
      const on = k === target;
      m.classList.toggle('is-active', on);
      m.setAttribute('aria-selected', on ? 'true' : 'false');
      m.setAttribute('tabindex', on ? '0' : '-1');
      panels[k]!.classList.toggle('is-active', on);
      if (on) panels[k]!.removeAttribute('hidden'); else panels[k]!.setAttribute('hidden', '');
    });
    turn += 90 * dir;
    wrap.style.setProperty('--journey-turn', turn + 'deg');
    cur = target;
    if (focus) months[cur].focus();
  }
  function stop() { scope.clearInterval(timer); timer = null; }
  function play() {
    stop();
    if (visible && !kbFocus && !document.hidden) timer = scope.setInterval(() => go(cur + 1, false), 4500);
  }

  months.forEach((m, k) => {
    m.addEventListener('click', () => { go(k, false); play(); }, { signal: scope.signal });
    m.addEventListener('keydown', (e) => {
      let t: number | null = null;
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') t = cur + 1;
      if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') t = cur - 1;
      if (e.key === 'Home') t = 0;
      if (e.key === 'End') t = n - 1;
      if (t !== null) { e.preventDefault(); go(t, true); }
    }, { signal: scope.signal });
  });
  root.addEventListener('focusin', (e) => {
    const t = e.target as HTMLElement;
    kbFocus = !!(t.matches && t.matches(':focus-visible'));
    if (kbFocus) stop();
  }, { signal: scope.signal });
  root.addEventListener('focusout', (e) => {
    if (!root.contains((e as FocusEvent).relatedTarget as Node) && kbFocus) { kbFocus = false; play(); }
  }, { signal: scope.signal });
  document.addEventListener('visibilitychange', play, { signal: scope.signal });
  if (!visible) {
    const io = scope.observe(new IntersectionObserver((e) => { visible = e[0].isIntersecting; play(); }, { threshold: 0.2 }));
    io.observe(root);
  }
  play();
}
