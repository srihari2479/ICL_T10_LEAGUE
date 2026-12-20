import { prefersReducedMotion, type Scope } from './scope';

// Scroll reveal for the inner "am-page" pages: elements below the fold start pending, then fade in.
export function initReveal(scope: Scope) {
  const targets = Array.from(document.querySelectorAll<HTMLElement>('.am-page [data-reveal]'));
  if (!targets.length || prefersReducedMotion() || !('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { (e.target as HTMLElement).classList.add('am-visible'); io.unobserve(e.target); }
    });
  }, { threshold: 0.08 });
  scope.observe(io);
  targets.forEach((el) => {
    if (el.getBoundingClientRect().top > window.innerHeight) el.classList.add('am-pending');
    io.observe(el);
  });
  return () => targets.forEach((el) => el.classList.remove('am-pending'));
}
