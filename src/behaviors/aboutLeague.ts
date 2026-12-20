import { prefersReducedMotion, type Scope } from './scope';

// Home "About the league" section: staged reveal on first view plus a gentle pointer tilt on the photo.
export function initAboutLeague(scope: Scope) {
  const section = document.querySelector<HTMLElement>('.about-league');
  if (!section || prefersReducedMotion() || !('IntersectionObserver' in window)) return;
  section.classList.add('al-pending');
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { section.classList.add('al-in'); io.disconnect(); }
    });
  }, { threshold: 0.18 });
  scope.observe(io);
  io.observe(section);

  const frame = section.querySelector<HTMLElement>('.about-league__frame');
  const fine = window.matchMedia('(hover:hover) and (pointer:fine)').matches;
  let onMove: ((ev: MouseEvent) => void) | null = null;
  let onLeave: (() => void) | null = null;
  if (frame && fine) {
    onMove = (ev) => {
      const r = frame.getBoundingClientRect();
      const x = (ev.clientX - r.left) / r.width - 0.5;
      const y = (ev.clientY - r.top) / r.height - 0.5;
      frame.style.setProperty('--tx', (x * 8).toFixed(2) + 'deg');
      frame.style.setProperty('--ty', (-y * 6).toFixed(2) + 'deg');
    };
    onLeave = () => { frame.style.setProperty('--tx', '0deg'); frame.style.setProperty('--ty', '0deg'); };
    frame.addEventListener('mousemove', onMove);
    frame.addEventListener('mouseleave', onLeave);
  }
  return () => {
    section.classList.remove('al-pending', 'al-in');
    if (frame && onMove && onLeave) { frame.removeEventListener('mousemove', onMove); frame.removeEventListener('mouseleave', onLeave); }
  };
}

// Home "From your local ground to a franchise squad": the track draws itself, then the steps rise in order.
export function initSquadSteps(scope: Scope) {
  const section = document.querySelector<HTMLElement>('.franchise-squad');
  if (!section || prefersReducedMotion() || !('IntersectionObserver' in window)) return;
  section.classList.add('sq-pending');
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { section.classList.add('sq-in'); io.disconnect(); }
    });
  }, { threshold: 0.25 });
  scope.observe(io);
  io.observe(section);
  return () => section.classList.remove('sq-pending', 'sq-in');
}

// Home "Player registration" section: copy and checklist rise in order, the player pass swings into place.
export function initSelectionTrials(scope: Scope) {
  const section = document.querySelector<HTMLElement>('.selection-trials');
  if (!section || prefersReducedMotion() || !('IntersectionObserver' in window)) return;
  section.classList.add('st-pending');
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { section.classList.add('st-in'); io.disconnect(); }
    });
  }, { threshold: 0.2 });
  scope.observe(io);
  io.observe(section);
  return () => section.classList.remove('st-pending', 'st-in');
}

// Home "Season 1 roadmap": the timeline draws itself, then the prize panel rises with the trophy.
export function initRoadmap(scope: Scope) {
  const section = document.querySelector<HTMLElement>('.season-roadmap');
  if (!section || prefersReducedMotion() || !('IntersectionObserver' in window)) return;
  section.classList.add('rm-pending');
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { section.classList.add('rm-in'); io.disconnect(); }
    });
  }, { threshold: 0.12 });
  scope.observe(io);
  io.observe(section);
  return () => section.classList.remove('rm-pending', 'rm-in');
}

// Home "Explore ICL T10": the four page cards rise in order.
export function initExplore(scope: Scope) {
  const section = document.querySelector<HTMLElement>('.explore');
  if (!section || prefersReducedMotion() || !('IntersectionObserver' in window)) return;
  section.classList.add('ex-pending');
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { section.classList.add('ex-in'); io.disconnect(); }
    });
  }, { threshold: 0.15 });
  scope.observe(io);
  io.observe(section);
  return () => section.classList.remove('ex-pending', 'ex-in');
}

function revealOnce(scope: Scope, el: HTMLElement | null, pending: string, shown: string, threshold: number) {
  if (!el || prefersReducedMotion() || !('IntersectionObserver' in window)) return;
  el.classList.add(pending);
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { el.classList.add(shown); io.disconnect(); }
    });
  }, { threshold });
  scope.observe(io);
  io.observe(el);
}

export function initFaqCta(scope: Scope) {
  const faq = document.querySelector<HTMLElement>('.faq');
  const cta = document.querySelector<HTMLElement>('.footer-cta');
  revealOnce(scope, faq, 'fq-pending', 'fq-in', 0.12);
  revealOnce(scope, cta, 'cta-pending', 'cta-in', 0.2);
  return () => {
    faq?.classList.remove('fq-pending', 'fq-in');
    cta?.classList.remove('cta-pending', 'cta-in');
  };
}

export function initPlayersModules(scope: Scope) {
  const els = Array.from(document.querySelectorAll<HTMLElement>('.pl-ground,.pl-steps,.pl-who,.pl-hubs,.pl-auction'));
  els.forEach((el) => revealOnce(scope, el, 'pl-pending', 'pl-in', 0.12));
  return () => els.forEach((el) => el.classList.remove('pl-pending', 'pl-in'));
}

export function initFranchiseModules(scope: Scope) {
  const els = Array.from(document.querySelectorAll<HTMLElement>('.franchise-includes,.franchise-cities,.franchise-why,.winning-squad,.franchise-roles,.journey'));
  els.forEach((el) => revealOnce(scope, el, 'fr-pending', 'fr-in', 0.12));
  return () => els.forEach((el) => el.classList.remove('fr-pending', 'fr-in'));
}

export function initSponsorModules(scope: Scope) {
  const els = Array.from(document.querySelectorAll<HTMLElement>('.sp-tiers,.sp-reach,.sp-deal'));
  els.forEach((el) => revealOnce(scope, el, 'sp-pending', 'sp-in', 0.12));
  return () => els.forEach((el) => el.classList.remove('sp-pending', 'sp-in'));
}
