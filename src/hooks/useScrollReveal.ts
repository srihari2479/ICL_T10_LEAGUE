import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * Reveals every `[data-reveal]` element as it scrolls into view.
 *
 * Why a scroll check instead of IntersectionObserver: IO can miss elements on a
 * very fast scroll or an in-page anchor jump, which would leave content stuck at
 * opacity 0. A single rAF-throttled scroll/resize pass can never skip an element,
 * so content is always revealed once it is near the viewport.
 *
 * Performance:
 *  - one passive scroll + one resize listener for the whole page
 *  - work is batched into a single requestAnimationFrame
 *  - revealed elements leave the pending set; when it empties, listeners detach
 *  - animates transform + opacity only (compositor-friendly)
 *  - `prefers-reduced-motion` reveals everything instantly, no motion
 *
 * Mount <ScrollRevealManager /> once near the app root. It re-scans on every route
 * change so freshly mounted pages animate in too.
 */
const REVEAL_SELECTOR = '[data-reveal]';
const STAGGER_STEP = 70; // ms between staggered children
const TRIGGER = 0.9; // reveal once the element's top passes 90% of the viewport

let pending: HTMLElement[] = [];
let listening = false;
let frame = 0;

function reduceMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function reveal(el: HTMLElement) {
  if (el.matches('[data-stagger]')) {
    const kids = Array.from(el.querySelectorAll<HTMLElement>(REVEAL_SELECTOR));
    kids.forEach((kid, i) => {
      kid.style.transitionDelay = `${Math.min(i, 10) * STAGGER_STEP}ms`;
      kid.classList.add('rv-in');
    });
  }
  el.classList.add('rv-in');
}

function check() {
  frame = 0;
  const vh = window.innerHeight || document.documentElement.clientHeight;
  const still: HTMLElement[] = [];
  for (const el of pending) {
    const r = el.getBoundingClientRect();
    // reveal when near the viewport, or when it sits above the fold already
    if (r.top < vh * TRIGGER && r.bottom > -vh * 0.5) reveal(el);
    else still.push(el);
  }
  pending = still;
  if (pending.length === 0) detach();
}

function onScroll() {
  if (!frame) frame = window.requestAnimationFrame(check);
}

function attach() {
  if (listening) return;
  listening = true;
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
}

function detach() {
  if (!listening) return;
  listening = false;
  window.removeEventListener('scroll', onScroll);
  window.removeEventListener('resize', onScroll);
}

function scan() {
  const nodes = Array.from(
    document.querySelectorAll<HTMLElement>('[data-reveal], [data-stagger]')
  ).filter(
    (n) => !n.classList.contains('rv-in') && !(n.closest('[data-stagger]') && !n.matches('[data-stagger]'))
  );
  if (reduceMotion()) {
    nodes.forEach(reveal);
    return;
  }
  pending = Array.from(new Set([...pending, ...nodes]));
  attach();
  // run once now so anything already on screen reveals immediately
  if (!frame) frame = window.requestAnimationFrame(check);
}

/**
 * Re-run the reveal scan after the DOM changes without a route change — e.g. a
 * filter that mounts fresh cards. New `[data-reveal]` nodes would otherwise keep
 * their hidden start-state, because the listeners detach once everything on
 * screen has revealed. Call this in an effect keyed on the thing that changed.
 */
export function rescanReveals() {
  if (typeof window === 'undefined') return;
  window.requestAnimationFrame(() => scan());
}

export const ScrollRevealManager: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    const id = window.requestAnimationFrame(() => scan());
    // a second pass after images/layout settle, in case heights shifted
    const t = window.setTimeout(scan, 350);
    return () => {
      window.cancelAnimationFrame(id);
      window.clearTimeout(t);
    };
  }, [pathname]);
  return null;
};

/** Count a number up to its target when it scrolls into view. Keeps any prefix/suffix. */
export function useCountUp(ref: React.RefObject<HTMLElement>, value: string, duration = 1100) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const match = value.match(/([^\d]*)([\d.,]+)(.*)/);
    if (!match) {
      el.textContent = value;
      return;
    }
    const [, prefix, numRaw, suffix] = match;
    const target = parseFloat(numRaw.replace(/,/g, ''));
    const decimals = numRaw.includes('.') ? (numRaw.split('.')[1] || '').length : 0;
    if (reduceMotion() || !Number.isFinite(target)) {
      el.textContent = value;
      return;
    }

    let raf = 0;
    let started = false;
    const render = (n: number) => {
      el.textContent = `${prefix}${n.toLocaleString('en-IN', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      })}${suffix}`;
    };
    render(0);

    const run = () => {
      const start = performance.now();
      const tick = (now: number) => {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3); // easeOutCubic
        render(target * eased);
        if (t < 1) raf = requestAnimationFrame(tick);
        else render(target);
      };
      raf = requestAnimationFrame(tick);
    };

    const onScrollCheck = () => {
      if (started || !el) return;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight || document.documentElement.clientHeight;
      if (r.top < vh * 0.9 && r.bottom > 0) {
        started = true;
        run();
        window.removeEventListener('scroll', onScrollCheck);
      }
    };
    window.addEventListener('scroll', onScrollCheck, { passive: true });
    onScrollCheck();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScrollCheck);
    };
  }, [ref, value, duration]);
}
