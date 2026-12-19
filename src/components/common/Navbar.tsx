import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useApp, NavigationPage } from '../../context/AppContext';
import { ThemeSwitcher, ThemeInline, ThemeSegmented, ENABLE_BLUE_THEME } from './ThemeSwitcher';
import { 
  Menu, 
  X, 
  ChevronRight,
  ChevronDown,
  ShieldCheck,
  Sun,
  Moon
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const { 
    currentPage, 
    theme,
    toggleTheme,
  } = useApp();

  const iclLogoSrc =
    theme === 'light'
      ? '/assets/brand/icl-logo.webp'
      : '/assets/brand/icl-logo-on-dark.webp';

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [registerDropdownOpen, setRegisterDropdownOpen] = useState(false);

  // Modules with two or more sections get a dropdown; single-page modules stay plain links.
  type NavChild = { label: string; page: NavigationPage; path: string; hint?: string };
  type NavItem = { label: string; page?: NavigationPage; path?: string; children?: NavChild[] };
  const navItems: NavItem[] = [
    { label: 'Home', page: 'home', path: '/' },
    {
      label: 'League',
      children: [
        { label: 'Season 1 roadmap', page: 'league', path: '/league', hint: 'Dates, format and squads' },
        { label: 'About ICL T10', page: 'about', path: '/about', hint: 'Vision and match rules' },
        { label: 'Fixtures', page: 'fixtures', path: '/fixtures', hint: 'Schedule and results' },
        { label: 'Tickets', page: 'tickets', path: '/tickets', hint: 'Book your seat' },
      ],
    },
    {
      label: 'Teams',
      children: [
        { label: 'All franchises', page: 'teams', path: '/teams', hint: 'Meet the eight teams' },
        { label: 'Districts and hubs', page: 'zones', path: '/districts', hint: 'Find your home team' },
      ],
    },
    {
      label: 'Players',
      children: [
        { label: 'Pathways and roadmap', page: 'players', path: '/players', hint: 'Influencer, icon, civilian' },
        { label: 'Register as a player', page: 'register-player', path: '/register-player', hint: 'District trials' },
        { label: 'Join as a creator', page: 'register-influencer', path: '/register-influencer', hint: 'Creator hub' },
        { label: 'Track application', page: 'tracker', path: '/tracker', hint: 'Check your status' },
      ],
    },
    { label: 'Franchise', page: 'franchise', path: '/franchise' },
    { label: 'Partners', page: 'sponsors', path: '/sponsors' },
    { label: 'Media', page: 'media', path: '/media' },
    { label: 'Help', page: 'help', path: '/help' },
  ];
  const isItemActive = (item: NavItem) =>
    item.children ? item.children.some((c) => c.page === currentPage) : item.page === currentPage;

  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [openAccordion, setOpenAccordion] = useState<string | null>(null);
  const navRef = useRef<HTMLElement>(null);
  const location = useLocation();
  useEffect(() => { setOpenMenu(null); }, [location.pathname]);
  useEffect(() => {
    const onDown = (e: MouseEvent) => { if (navRef.current && !navRef.current.contains(e.target as Node)) setOpenMenu(null); };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpenMenu(null); };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey); };
  }, []);

  return (
    <>
      {/* Main Sticky Header: Sleek, Perfect Alignment, Edge-to-Edge */}
      <header className="sticky top-0 z-40 bg-[var(--kreeda-nav-bg)] backdrop-blur-xl border-b border-black/10 dark:border-white/10 transition-colors duration-200 shadow-sm dark:shadow-tactile">
        <div className="w-full px-2.5 xs:px-4 sm:px-8 lg:px-12 h-16 sm:h-18 flex items-center justify-between gap-2 sm:gap-4">
          
          {/* Official League Brand Logo */}
          <Link 
            to="/"
            className="flex items-center group focus:outline-none flex-shrink-0 py-1"
            aria-label="ICL T10 Home"
          >
            <img 
              src={iclLogoSrc} 
              alt="ICL T10 Official League" 
              className="h-10 xs:h-11 sm:h-12 w-auto object-contain group-hover:scale-105 transition-transform duration-200"
            />
          </Link>

          {/* Desktop Navigation Links - Level Single-Line Baseline */}
          <nav ref={navRef} className="hidden lg:flex items-center gap-1 xl:gap-1.5">
            {navItems.map((item) => {
              const active = isItemActive(item);
              const cls = `inline-flex items-center gap-1 px-2.5 xl:px-3 py-1.5 text-xs sm:text-sm font-bold tracking-wide transition-colors duration-150 whitespace-nowrap outline-none focus-visible:ring-2 focus-visible:ring-accent border select-none ${
                active
                  ? 'text-accent-ink bg-accent/10 dark:bg-accent/15 font-black border-accent/30'
                  : 'border-transparent text-[var(--kreeda-text-secondary)] hover:text-[var(--kreeda-text-primary)] hover:bg-black/5 dark:hover:bg-white/5'
              }`;
              if (!item.children) {
                return <Link key={item.label} to={item.path!} className={cls}>{item.label}</Link>;
              }
              const open = openMenu === item.label;
              return (
                <div key={item.label} className="relative" onMouseEnter={() => setOpenMenu(item.label)} onMouseLeave={() => setOpenMenu(null)}>
                  <button type="button" className={cls} aria-haspopup="true" aria-expanded={open} onClick={() => setOpenMenu(open ? null : item.label)}>
                    {item.label}
                    <ChevronDown className={`w-3.5 h-3.5 transition-transform ${open ? 'rotate-180' : ''}`} />
                  </button>
                  {open && (
                    <div className="absolute left-0 top-full pt-2 z-50">
                      <div className="w-72 bg-[var(--kreeda-surface)] border border-[var(--kreeda-border-subtle)] border-t-4 border-t-accent shadow-2xl py-1.5">
                        {item.children.map((c) => (
                          <Link
                            key={c.path}
                            to={c.path}
                            className={`block px-4 py-2.5 hover:bg-accent/10 transition-colors ${currentPage === c.page ? 'bg-accent/10' : ''}`}
                          >
                            <span className={`block text-sm font-bold ${currentPage === c.page ? 'text-accent-ink' : 'text-[var(--kreeda-text-primary)]'}`}>{c.label}</span>
                            {c.hint && <span className="block text-xs text-[var(--kreeda-text-muted)] mt-0.5">{c.hint}</span>}
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </nav>

          {/* Right Header Actions */}
          <div className="flex items-center gap-1.5 xs:gap-2 sm:gap-3 flex-shrink-0">
            
            {/* Join League Primary CTA (Single-Line, Sleek) */}
            <div className="relative">
              <button
                onClick={() => setRegisterDropdownOpen(!registerDropdownOpen)}
                className="px-2.5 xs:px-4 py-2.5 rounded-none bg-accent hover:brightness-110 text-white font-black text-[11px] xs:text-xs sm:text-sm uppercase tracking-wider transition btn-tactile whitespace-nowrap"
              >
                Join League
              </button>

              {registerDropdownOpen && (
                <>
                  {/* Backdrop to close when clicking outside on mobile */}
                  <div 
                    className="fixed inset-0 z-40 bg-black/40 backdrop-blur-xs sm:bg-transparent"
                    onClick={() => setRegisterDropdownOpen(false)} 
                  />

                  <div className="fixed inset-x-2 xs:inset-x-3 top-[4.25rem] sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-3 sm:w-72 max-w-[calc(100vw-1rem)] bg-[var(--kreeda-surface)] border border-black/10 dark:border-white/15 rounded-none shadow-2xl p-2 xs:p-2.5 z-50 animate-in fade-in zoom-in-95 duration-150">
                    <div className="px-2.5 xs:px-3 py-1.5 text-[11px] xs:text-xs font-bold uppercase tracking-widest text-accent-ink">
                      Official Registration Gateways
                    </div>
                    
                    <Link
                      to="/register-player"
                      onClick={() => setRegisterDropdownOpen(false)}
                      className="w-full text-left p-2.5 xs:p-3 rounded-none hover:bg-black/5 dark:hover:bg-white/5 flex items-center justify-between text-sm text-[var(--kreeda-text-primary)] group transition"
                    >
                      <div className="min-w-0 pr-2">
                        <div className="font-extrabold text-accent-ink text-xs xs:text-sm sm:text-base transition">
                          Player Registration
                        </div>
                        <div className="text-[10.5px] xs:text-xs text-[var(--kreeda-text-muted)] mt-0.5 truncate">District trials &amp; talent scouting</div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-[var(--kreeda-text-muted)] group-hover:translate-x-1 text-accent-ink transition-transform flex-shrink-0" />
                    </Link>

                    <Link
                      to="/register-influencer"
                      onClick={() => setRegisterDropdownOpen(false)}
                      className="w-full text-left p-2.5 xs:p-3 rounded-none hover:bg-black/5 dark:hover:bg-white/5 flex items-center justify-between text-sm text-[var(--kreeda-text-primary)] group mt-1 transition"
                    >
                      <div className="min-w-0 pr-2">
                        <div className="font-extrabold text-accent-ink text-xs xs:text-sm sm:text-base transition">
                          Influencer &amp; Creator Hub
                        </div>
                        <div className="text-[10.5px] xs:text-xs text-[var(--kreeda-text-muted)] mt-0.5 truncate">Dugout vloggers &amp; presenters</div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-[var(--kreeda-text-muted)] group-hover:translate-x-1 text-accent-ink transition-transform flex-shrink-0" />
                    </Link>

                    <div className="border-t border-black/10 dark:border-white/10 my-1.5 pt-1.5">
                      <Link
                        to="/tracker"
                        onClick={() => setRegisterDropdownOpen(false)}
                        className="w-full text-left px-2.5 xs:px-3 py-2 rounded-none hover:bg-black/5 dark:hover:bg-white/5 flex items-center gap-2 text-xs font-bold text-[var(--kreeda-text-primary)] block"
                      >
                        <span>Check Application Status</span>
                      </Link>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Utility Divider & Controls */}
            <div className="flex items-center gap-1 xs:gap-1.5 pl-1.5 xs:pl-2 border-l border-black/10 dark:border-white/10">
              
              {ENABLE_BLUE_THEME ? (
                <>
                  <ThemeInline />
                  <ThemeSwitcher />
                </>
              ) : (
                <button
                  onClick={(e) => toggleTheme(e)}
                  className="hidden sm:inline-flex p-2.5 rounded-none bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 text-[var(--kreeda-text-primary)] border border-black/10 dark:border-white/15 transition btn-tactile"
                  aria-label={theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'}
                  title={theme === 'light' ? 'Dark theme' : 'Light theme'}
                >
                  {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4 text-accent-ink" />}
                </button>
              )}

              {/* Admin Desk Link Button */}
              <Link
                to="/admin"
                className="hidden sm:inline-flex p-2.5 rounded-none bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 text-success dark:text-success border border-black/10 dark:border-white/15 transition btn-tactile"
                title="Admin & Operations Center"
              >
                <ShieldCheck className="w-4 h-4" />
              </Link>

              {/* Mobile Hamburger Button */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="lg:hidden p-2.5 rounded-none bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 text-[var(--kreeda-text-primary)] border border-black/10 dark:border-white/15"
                aria-label="Toggle navigation menu"
              >
                <Menu className="w-5 h-5" />
              </button>

            </div>

          </div>
        </div>

        {/* Mobile drawer (right side panel) */}
      </header>

      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-[60]" role="dialog" aria-modal="true" aria-label="Navigation menu">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="arena adaptive grid-fx absolute right-0 top-0 h-full w-[88%] max-w-[340px] border-l border-white/10 shadow-2xl flex flex-col animate-in slide-in-from-right duration-200">
            <div className="flex items-center justify-between px-5 h-20 flex-shrink-0">
              <img
                src={iclLogoSrc}
                alt="ICL T10"
                className="h-11 w-auto object-contain"
              />
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="w-10 h-10 flex items-center justify-center border border-white/60 text-white rounded-lg hover:bg-white/10 transition"
                aria-label="Close navigation menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <nav className="flex-1 overflow-y-auto overscroll-contain px-5 pb-4">
              {navItems.map((item) => {
                const active = isItemActive(item);
                const rowCls = 'flex items-center justify-between w-full py-3 border-b border-white/10 uppercase text-sm font-bold tracking-wide text-left';
                if (!item.children) {
                  return (
                    <Link key={item.label} to={item.path!} onClick={() => setMobileMenuOpen(false)} className={rowCls}>
                      <span className={active ? 'text-accent-ink border-b-2 border-accent pb-0.5' : 'text-white'}>{item.label}</span>
                      <ChevronRight className={`w-4 h-4 ${active ? 'text-accent-ink' : 'text-white/40'}`} />
                    </Link>
                  );
                }
                const open = openAccordion === item.label || (openAccordion === null && active);
                return (
                  <div key={item.label}>
                    <button type="button" className={rowCls} aria-expanded={open} onClick={() => setOpenAccordion(open ? '' : item.label)}>
                      <span className={active ? 'text-accent-ink border-b-2 border-accent pb-0.5' : 'text-white'}>{item.label}</span>
                      <ChevronDown className={`w-4 h-4 transition-transform ${open ? 'rotate-180 text-accent-ink' : 'text-white/40'}`} />
                    </button>
                    {open && (
                      <div className="border-b border-white/10 bg-white/5 -mx-5 px-5 py-1">
                        {item.children.map((c) => (
                          <Link
                            key={c.path}
                            to={c.path}
                            onClick={() => setMobileMenuOpen(false)}
                            className={`block py-2.5 pl-3 border-l-2 text-sm font-semibold ${currentPage === c.page ? 'border-accent text-accent-ink' : 'border-white/15 text-white/85'}`}
                          >
                            {c.label}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}

              <div className="pt-4 space-y-2.5">
                {ENABLE_BLUE_THEME ? (
                  <ThemeSegmented />
                ) : (
                  <button
                    onClick={(e) => toggleTheme(e)}
                    className="w-full py-2.5 px-2 border border-white/25 text-white text-[11px] font-bold uppercase tracking-wide whitespace-nowrap flex items-center justify-center gap-2 rounded-lg"
                  >
                    {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4 text-accent-ink" />}
                    {theme === 'light' ? 'Dark Theme' : 'Light Theme'}
                  </button>
                )}
                <Link
                  to="/admin"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex-1 py-2.5 px-2 border border-white/25 text-success text-[11px] font-bold uppercase tracking-wide whitespace-nowrap flex items-center justify-center gap-2 rounded-lg"
                >
                  <ShieldCheck className="w-4 h-4" /> Admin
                </Link>
              </div>
            </nav>

            <div className="px-5 pt-3 pb-5 space-y-2.5 flex-shrink-0 border-t border-white/10">
              <Link
                to="/register-influencer"
                onClick={() => setMobileMenuOpen(false)}
                className="block w-full py-2.5 rounded-full border-2 border-white text-white text-center font-bold text-sm"
              >
                Creator &amp; Influencer Portal
              </Link>
              <Link
                to="/register-player"
                onClick={() => setMobileMenuOpen(false)}
                className="block w-full py-2.5 rounded-full bg-accent text-[#011347] text-center font-bold text-sm"
              >
                Register for Trials
              </Link>
            </div>
          </aside>
        </div>
      )}
    </>
  );
};
