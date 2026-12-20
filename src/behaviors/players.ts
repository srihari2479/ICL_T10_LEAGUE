import { prefersReducedMotion, type Scope } from './scope';

type Pt = [number, number];
const ARCS: Pt[][] = [
  [[-173.6, 389], [174.1, -249.8], [521.8, 389]],
  [[521.8, 389], [836.1, -296.2], [1202.8, 389]],
  [[1202.8, 389], [1550.5, -450.5], [1898.2, 389]],
];
const easeOut = (e: number) => 1 - (1 - e) * (1 - e);
const easeIn = (e: number) => e * e;
function arcPoint(arc: number, t: number): Pt {
  const p = ARCS[arc];
  const u = 1 - t;
  return [u * u * p[0][0] + 2 * u * t * p[1][0] + t * t * p[2][0], u * u * p[0][1] + 2 * u * t * p[1][1] + t * t * p[2][1]];
}

interface Seg {
  ms: number; arc?: number; t0?: number; t1?: number; ease?: (e: number) => number; fadeIn?: boolean; fadeOut?: boolean;
  rest?: number; land?: boolean; hide?: boolean; from?: number; to?: number; fadeOutEnd?: boolean;
}
const DESKTOP: Seg[] = [
  { arc: 0, t0: 0, t1: 0.5, ms: 950, ease: easeOut, fadeIn: true },
  { rest: 0, ms: 750 },
  { arc: 0, t0: 0.5, t1: 1, ms: 900, ease: easeIn },
  { rest: 1, ms: 1000, land: true },
  { arc: 1, t0: 0, t1: 0.5, ms: 1000, ease: easeOut },
  { rest: 2, ms: 750 },
  { arc: 1, t0: 0.5, t1: 1, ms: 950, ease: easeIn },
  { rest: 3, ms: 1100, land: true },
  { arc: 2, t0: 0, t1: 0.55, ms: 900, ease: easeOut, fadeOut: true },
  { hide: true, ms: 450 },
];
const MOBILE: Seg[] = [
  { rest: 0, ms: 1100, fadeIn: true },
  { from: 0, to: 1, ms: 750 },
  { rest: 1, ms: 1100, land: true },
  { from: 1, to: 2, ms: 750 },
  { rest: 2, ms: 1100, land: true },
  { from: 2, to: 3, ms: 750 },
  { rest: 3, ms: 1300, land: true, fadeOutEnd: true },
  { hide: true, ms: 400 },
];

// "Four steps" ball runner that follows the step markers.
function initFourSteps(scope: Scope) {
  const root = document.querySelector<HTMLElement>('.four-steps');
  if (!root) return;
  const stage = root.querySelector<HTMLElement>('.four-steps__stage');
  const runner = root.querySelector<HTMLElement>('.four-steps__runner');
  const steps = Array.from(root.querySelectorAll<HTMLElement>('.four-step'));
  const list = root.querySelector<HTMLElement>('.four-steps__list');
  if (!stage || !runner || !list || steps.length !== 4 || prefersReducedMotion()) return;

  const mq = window.matchMedia('(min-width: 1200px)');
  let seq = DESKTOP, total = 0, scale = 1, pts: Pt[] | null = null, ball = 57;
  let t = 0, last = 0, running = false, inView = false, raf = 0, spin = 0, prevX: number | null = null, cur = -1;

  function measure() {
    const wide = mq.matches;
    seq = wide ? DESKTOP : MOBILE;
    total = seq.reduce((a, s) => a + s.ms, 0);
    ball = runner!.offsetWidth || 57;
    scale = stage!.clientWidth / 1440;
    if (wide) { list!.style.removeProperty('--rail-bottom'); pts = null; return; }
    const sr = stage!.getBoundingClientRect();
    pts = steps.map((s) => {
      const b = s.querySelector('.four-step__ball')!.getBoundingClientRect();
      return [b.left - sr.left + b.width / 2, b.top - sr.top + b.height / 2] as Pt;
    });
    const lastStep = steps[3].getBoundingClientRect();
    const lastBall = steps[3].querySelector('.four-step__ball')!.getBoundingClientRect();
    list!.style.setProperty('--rail-bottom', Math.max(0, lastStep.bottom - (lastBall.top + lastBall.height / 2)) + 'px');
  }
  function setActive(i: number) {
    if (i !== cur) { cur = i; steps.forEach((s, k) => s.classList.toggle('is-active', k === i)); }
  }
  function restPos(i: number): Pt {
    if (pts) return pts[i];
    let p: Pt = i === 0 ? arcPoint(0, 0.5) : i === 1 ? arcPoint(0, 1) : i === 2 ? arcPoint(1, 0.5) : arcPoint(1, 1);
    if (i === 2) p = [849.2, 46.4];
    return [p[0] * scale, p[1] * scale];
  }
  function frame() {
    let c = t % total, idx = 0;
    while (c >= seq[idx].ms) { c -= seq[idx].ms; idx++; }
    const seg = seq[idx];
    const p = c / seg.ms;
    let opacity = 1, sx = 1, sy = 1, x: number, y: number;
    if (seg.hide) { runner!.style.opacity = '0'; prevX = null; setActive(-1); return; }
    if (seg.rest !== undefined) {
      const pos = restPos(seg.rest);
      x = pos[0]; y = pos[1];
      setActive(seg.rest);
      if (seg.land && p < 0.25) {
        const e = Math.sin((p / 0.25) * Math.PI);
        sx = 1 + 0.14 * e; sy = 1 - 0.14 * e; y += 0.07 * ball * e;
      }
      if (seg.fadeIn && p < 0.2) opacity = p / 0.2;
      if (seg.fadeOutEnd && p > 0.8) opacity = (1 - p) / 0.2;
    } else if (seg.arc !== undefined) {
      const u = seg.t0! + (seg.t1! - seg.t0!) * seg.ease!(p);
      const pt = arcPoint(seg.arc, u);
      if (seg.arc === 1 && seg.t1 === 0.5) pt[0] += (849.2 - 862.3) * easeOut(p);
      if (seg.arc === 1 && seg.t0 === 0.5) pt[0] += (849.2 - 862.3) * (1 - p);
      x = pt[0] * scale; y = pt[1] * scale;
      if (seg.fadeIn) opacity = Math.min(1, p / 0.25);
      if (seg.fadeOut) opacity = Math.max(0, 1 - Math.max(0, p - 0.5) / 0.5);
    } else {
      const a = pts![seg.from!], b = pts![seg.to!];
      const e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      x = a[0] + (b[0] - a[0]) * e; y = a[1] + (b[1] - a[1]) * e;
      spin += 9;
    }
    if (prevX !== null) spin += 1.1 * (pts ? 0 : 1) * (x - prevX);
    if (pts && prevX === null) spin = 0;
    prevX = x;
    const half = ball / 2;
    runner!.style.opacity = String(opacity);
    runner!.style.transform = `translate(${x - half}px,${y - half}px) rotate(${spin.toFixed(1)}deg) scale(${sx},${sy})`;
  }
  function tick(now: number) {
    raf = 0;
    if (!running) return;
    t += Math.min(64, now - last);
    last = now;
    frame();
    raf = scope.requestAnimationFrame(tick);
  }
  function update() {
    const should = inView && !document.hidden;
    if (should !== running) {
      running = should;
      if (running) { last = performance.now(); if (!raf) raf = scope.requestAnimationFrame(tick); }
    }
  }

  measure();
  root.classList.add('is-animated');
  frame();
  let resizeTimer: number | null = null;
  function onResize() {
    scope.clearTimeout(resizeTimer);
    resizeTimer = scope.setTimeout(() => { measure(); prevX = null; frame(); }, 120);
  }
  window.addEventListener('resize', onResize, { signal: scope.signal });
  window.addEventListener('load', onResize, { signal: scope.signal });
  if ('ResizeObserver' in window) scope.observe(new ResizeObserver(onResize)).observe(list);
  mq.addEventListener('change', () => { t = 0; measure(); prevX = null; frame(); }, { signal: scope.signal });
  if ('IntersectionObserver' in window) {
    scope.observe(new IntersectionObserver((e) => { inView = e[0].isIntersecting; update(); }, { threshold: 0.15 })).observe(root);
  } else inView = true;
  document.addEventListener('visibilitychange', update, { signal: scope.signal });
  update();

  return () => {
    root.classList.remove('is-animated');
    steps.forEach((s) => s.classList.remove('is-active'));
  };
}

export function initPlayers(scope: Scope) {
  const cleanups: (void | (() => void))[] = [];

  // Trial path: reveal once on first view.
  const path = document.querySelector<HTMLElement>('.trial-path');
  if (path && !prefersReducedMotion() && 'IntersectionObserver' in window) {
    path.classList.add('is-ready');
    const io = scope.observe(new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { path.classList.add('is-visible'); io.disconnect(); } });
    }, { threshold: 0.3 }));
    io.observe(path);
  }

  cleanups.push(initFourSteps(scope));

  // Shortlist: reveal once on first view.
  const shortlist = document.querySelector<HTMLElement>('.shortlist');
  if (shortlist && !prefersReducedMotion() && 'IntersectionObserver' in window) {
    shortlist.classList.add('is-ready');
    const io = scope.observe(new IntersectionObserver((e) => {
      if (e[0].isIntersecting) { shortlist.classList.add('is-visible'); io.disconnect(); }
    }, { threshold: 0.3 }));
    io.observe(shortlist.querySelector('.shortlist__stage') || shortlist);
  }

  return () => cleanups.forEach((c) => typeof c === 'function' && c());
}
