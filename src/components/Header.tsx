import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { createScope } from '../behaviors/scope';

const NAV = [
  { href: '/', label: 'Season 1' },
  { href: '/players', label: 'Players' },
  { href: '/franchise', label: 'Franchises' },
  { href: '/partnerships', label: 'Partnerships' },
  { href: '/venues', label: 'Venues' },
  { href: '/about', label: 'About' },
];
/** Pages that belong to the Partnerships hub, so the single nav item stays highlighted on them. */
const PARTNER_PAGES = ['/sponsorship', '/team-sponsorship', '/creator-campaigns', '/media-partners'];
const VENUE_LINKS = [
  { href: '/venues', label: 'All Venues' },
  { href: '/amaravati', label: 'Amaravati' },
  { href: '/hyderabad', label: 'Hyderabad' },
];

const MORE_LINKS = [
  { href: '/videos', label: 'Videos' },
  { href: '/matches', label: 'Matches' },
  { href: '/teams', label: 'Teams' },
  { href: '/stats', label: 'Stats' },
  { href: '/auction', label: 'Auction' },
];

/** The League pages (Videos, Matches, Teams, Stats, Auction) are still in preview: the menu shows locally and stays hidden on the live site unless VITE_SHOW_LEAGUE=true. */
const SHOW_MORE = import.meta.env.DEV || import.meta.env.VITE_SHOW_LEAGUE === 'true';

const SHOW_PARTNER_BUTTON = ['/', '/coming-soon'];
const REGISTER = { label: 'Register as a Player', href: '/player-registration' as string, form: undefined as string | undefined };
const ROUTE_CTA: Record<string, { label: string; href: string; form?: string }> = {
  '/sponsorship': { label: 'Partner With Us', href: '#sponsor-form', form: 'sponsor' },
  '/media-partners': { label: 'Apply as Media Partner', href: '#media-enquiry' },
  '/creator-campaigns': { label: 'Brief Us', href: '/partnerships', form: 'sponsor' },
  '/team-sponsorship': { label: 'Sponsor a Team', href: '#pick-team' },
  '/partnerships': { label: 'Request the Sponsorship Deck', href: '#sponsor-form', form: 'sponsor' },
  '/franchise': { label: 'Enquire Now', href: '#enquire-form', form: 'enquiry' },
};

function Dropdown({ path, label, id, links }: { path: string; label: string; id: string; links: { href: string; label: string; form?: string }[] }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLLIElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const active = links.some((l) => path === l.href.split('#')[0]);

  useEffect(() => {
    const outside = (e: PointerEvent) => { if (e.target instanceof Node && !root.current?.contains(e.target)) setOpen(false); };
    const close = () => setOpen(false);
    document.addEventListener('pointerdown', outside);
    const menu = document.getElementById('mainNav');
    menu?.addEventListener('hidden.bs.offcanvas', close);
    return () => { document.removeEventListener('pointerdown', outside); menu?.removeEventListener('hidden.bs.offcanvas', close); };
  }, []);

  return (
    <li className="nav-item partnership-nav" ref={root}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setOpen(false); }}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && open) { e.preventDefault(); e.stopPropagation(); setOpen(false); toggle.current?.focus(); }
        if (e.key === 'ArrowDown' && e.target === toggle.current) { e.preventDefault(); setOpen(true); }
      }}>
      <button ref={toggle} type="button" className={`nav-link partnership-nav__toggle${active ? ' active' : ''}`} aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
        {label}<i className={`bi bi-chevron-${open ? 'up' : 'down'}`} aria-hidden="true" />
      </button>
      <ul id={id} className="partnership-nav__links" hidden={!open}>
        {links.map((l) => (
          <li key={l.label}>
            {l.form
              ? <a href={l.href} data-form={l.form} onClick={() => setOpen(false)}>{l.label}</a>
              : <Link to={l.href} aria-current={path === l.href ? 'page' : undefined} onClick={() => setOpen(false)}>{l.label}</Link>}
          </li>
        ))}
      </ul>
    </li>
  );
}

function activeHref(path: string, search: string) {
  const p = path.replace(/\/+$/, '') || '/';
  for (const e of NAV) {
    const [n, q] = e.href.split('?');
    if (q !== undefined) { if (p === n && search === '?' + q) return e.href; continue; }
    if (p === n || (n !== '/' && p.startsWith(n + '/'))) return e.href;
    if (n === '/partnerships' && PARTNER_PAGES.includes(p)) return e.href;
  }
  return null;
}

export default function Header() {
  const { pathname, search } = useLocation();
  const path = pathname.replace(/\/+$/, '') || '/';
  const active = activeHref(pathname, search);
  const cta = ROUTE_CTA[path] || REGISTER;

  // Scrolled state, offcanvas wiring (Bootstrap JS is loaded lazily, as on iclt10.in).
  useEffect(() => {
    const scope = createScope();
    let cancelled = false;
    let teardown: (() => void) | undefined;
    const w = window as unknown as { bootstrap?: typeof import('bootstrap') };
    const load = w.bootstrap ? Promise.resolve(w.bootstrap) : import('bootstrap').then((m) => { w.bootstrap = m; return m; });
    const header = document.getElementById('siteHeader');
    let ticking = false;
    const update = () => { header?.classList.toggle('is-scrolled', window.scrollY > 12); ticking = false; };
    window.addEventListener('scroll', () => { if (!ticking) { scope.requestAnimationFrame(update); ticking = true; } }, { passive: true, signal: scope.signal });
    update();
    load.then((bs) => {
      if (cancelled) return;
      const desktop = window.matchMedia('(min-width: 992px)');
      const menu = document.getElementById('mainNav');
      if (menu) {
        const oc = bs.Offcanvas.getOrCreateInstance(menu);
        menu.addEventListener('click', (e) => {
          const a = (e.target as HTMLElement).closest('a[href]');
          if (a && !a.hasAttribute('data-bs-toggle') && !desktop.matches) oc.hide();
        }, { signal: scope.signal });
        desktop.addEventListener('change', (e) => { if (e.matches) oc.hide(); }, { signal: scope.signal });
      }
      teardown = () => scope.dispose();
    });
    return () => { cancelled = true; scope.dispose(); teardown?.(); };
  }, []);

  return (
    <header className="site-header" id="siteHeader">
      <nav className="navbar navbar-expand-lg site-nav" aria-label="Main navigation">
        <div className="tat-container site-nav__inner">
          {' '}
          <Link className="navbar-brand site-nav__brand" to="/" aria-label="ICL T10 home">
            {' '}<img className="site-nav__logo" src="/images/logo/icl-logo.webp" alt="ICL T10 logo" width="120" height="67" />{' '}
          </Link>{' '}
          <div className="site-nav__mobile-actions d-lg-none">
            <a className="tat-btn tat-btn--primary tat-btn--sm d-none d-sm-inline-flex" href={cta.href} data-form={cta.form}>{cta.label}</a>{' '}
            <button className="navbar-toggler site-nav__toggler" type="button" data-bs-toggle="offcanvas" data-bs-target="#mainNav" aria-controls="mainNav" aria-label="Open navigation menu">
              <i className="bi bi-list" aria-hidden="true" />
            </button>
          </div>
          <div className="offcanvas offcanvas-end site-offcanvas" tabIndex={-1} id="mainNav" aria-labelledby="mainNavLabel">
            <div className="offcanvas-header">
              <Link className="site-offcanvas__brand" to="/" aria-label="ICL T10 home">
                {' '}<img src="/images/logo/icl-logo.webp" alt="ICL T10 logo" width="120" height="67" />{' '}
              </Link>
              <p className="visually-hidden" id="mainNavLabel">Main menu</p>
              <button type="button" className="site-offcanvas__close" data-bs-dismiss="offcanvas" aria-label="Close navigation menu">
                <i className="bi bi-x-lg" aria-hidden="true" />
              </button>
            </div>
            <div className="offcanvas-body">
              <ul className="navbar-nav site-nav__menu">
                {NAV.map((e) => {
                                  if (e.href === '/venues') return <Dropdown key={e.href} path={path} label="Venues" id="venueNavLinks" links={VENUE_LINKS} />;
                  const on = e.href === active;
                  return (
                    <li className="nav-item" key={e.href}>
                      <Link className={on ? 'nav-link active' : 'nav-link'} to={e.href} aria-current={on ? 'page' : undefined}>{e.label}</Link>
                    </li>
                  );
                })}
                {SHOW_MORE && <Dropdown path={path} label="More" id="moreNavLinks" links={MORE_LINKS} />}
              </ul>
              <div className="site-nav__actions">
                <Link className="site-nav__login" to="/login">Log in</Link>{' '}
                {SHOW_PARTNER_BUTTON.includes(path) && (<><Link className="tat-btn tat-btn--outline site-nav__partner" to="/partnerships">Partner With Us</Link>{' '}</>)}
                <a className="tat-btn tat-btn--primary" href={cta.href} data-form={cta.form}>{cta.label}</a>
              </div>
            </div>
          </div>
        </div>
      </nav>
    </header>
  );
}
