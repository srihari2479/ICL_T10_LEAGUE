import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { useFranchises } from '../../hooks/useLeagueData';
import { Shield, ExternalLink, Mail, MapPin } from 'lucide-react';

export const Footer: React.FC = () => {
  const { pathname } = useLocation();
  const showClosingCta = !['/register-player', '/register', '/register-influencer', '/creators', '/tickets', '/box-office', '/tracker', '/track', '/admin'].includes(pathname.toLowerCase());
  const { theme, themeChoice, setCurrentPage, setSelectedFranchise, openKreedaBoundaryModal } = useApp();
  const { franchises } = useFranchises();
  const iclFooterLogo =
    theme === 'light' && themeChoice !== 'blue'
      ? '/assets/brand/icl-logo.webp'
      : '/assets/brand/icl-logo-on-dark.webp';

  const handleFranchiseClick = (franchiseId: string) => {
    const f = franchises.find((item) => item.id === franchiseId);
    if (f) {
      setSelectedFranchise(f);
      setCurrentPage('teams');
    }
  };

  return (
    <footer className="w-full bg-[#DCE5F5] dark:bg-[#0A1128] border-t border-black/10 dark:border-white/10 text-slate-700 dark:text-slate-300 text-sm mt-auto shadow-2xl relative z-10 transition-colors duration-200">
      
      {/* Closing CTA band (hidden on task pages so forms stay focused) */}
      {showClosingCta && (
      <div
        className="arena adaptive grid-fx relative overflow-hidden text-white border-b border-white/10"
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 [html.light_&]:hidden"
          style={{ backgroundImage: "url('/assets/icl/banners/closing-cta-bg.webp')", backgroundSize: 'cover', backgroundPosition: 'center' }}
        />
        <div className="absolute inset-0 bg-[#0A0F1D]/55 [html.light_&]:hidden" />
        <div className="relative px-4 sm:px-8 lg:px-12 xl:px-16 py-8 sm:py-10 flex flex-col md:flex-row items-center justify-between gap-5 text-center md:text-left">
          <div>
            <div className="text-white font-bebas text-2xl sm:text-4xl tracking-wide">
              LET&apos;S BUILD <span className="text-accent-ink">ICL T10</span> TOGETHER
            </div>
            <p className="text-xs sm:text-sm text-slate-200 mt-1 max-w-xl">
              Trial for a franchise jersey, partner with a city club, or book your stadium night. Season 1 starts here.
            </p>
          </div>
          <div className="flex flex-col xs:flex-row gap-3 w-full md:w-auto">
            <Link to="/register-player" className="px-5 py-3 bg-accent hover:bg-accent-hover text-[#070B14] font-bebas tracking-wider text-base text-center transition">
              Register for Trials
            </Link>
            <Link to="/sponsors" className="px-5 py-3 border border-white/40 hover:border-accent hover:text-accent-ink font-bebas tracking-wider text-base text-center transition">
              Partner With Us
            </Link>
          </div>
        </div>
      </div>
      )}

      {/* Top Banner: Responsible Tournament & Kreeda Boundary */}
      <div className="footer-top-banner border-b border-black/10 dark:border-white/10 bg-[#E8EDF7] dark:bg-[#070D1F] py-3.5 sm:py-5 px-2.5 xs:px-4 sm:px-8 lg:px-12 xl:px-16 transition-colors duration-200">
        <div className="w-full flex flex-col md:flex-row items-center justify-between gap-3 sm:gap-4 text-center md:text-left">
          <div className="flex items-start sm:items-center gap-2.5 sm:gap-3 text-left">
            <Shield className="w-4 h-4 xs:w-5 xs:h-5 text-accent-ink flex-shrink-0 mt-0.5 sm:mt-0" />
            <span className="text-[11px] xs:text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed font-medium">
              <strong className="text-slate-900 dark:text-white font-bold">Official DPR Architectural Governance:</strong> Live cricket scores, wagon wheels, commentary &amp; points standings are powered exclusively via Kreeda App.
            </span>
          </div>

          <button
            onClick={() => openKreedaBoundaryModal()}
            className="text-[11px] xs:text-xs sm:text-sm font-bold text-accent-ink hover:text-accent-ink flex items-center gap-1.5 transition btn-tactile whitespace-nowrap"
          >
            <span>Learn About Kreeda App Integration</span>
            <ExternalLink className="w-3.5 h-3.5 text-accent-ink" />
          </button>
        </div>
      </div>

      {/* Main Footer Links Grid - Edge to Edge Full Width */}
      <div className="w-full px-2.5 xs:px-4 sm:px-8 lg:px-12 xl:px-16 py-8 sm:py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 sm:gap-8">
        
        {/* Brand Column */}
        <div className="lg:col-span-2 space-y-4">
          <Link to="/" className="inline-block group focus:outline-none">
            <img 
              src={iclFooterLogo} 
              alt="ICL T10 Official League Logo" 
              className="h-20 sm:h-24 w-auto object-contain group-hover:scale-105 transition-transform duration-200"
            />
          </Link>

          <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed max-w-md font-medium">
            ICL T10, the Influencer Cricket League, is the premier grassroots and professional cricket league representing 8 regional franchises across Andhra Pradesh and Telangana. Uniting communities through the spirit of fast-paced 10-over cricket.
          </p>

          <div className="pt-2 text-xs sm:text-sm text-slate-700 dark:text-slate-300 space-y-2 font-medium">
            <div className="flex items-center gap-2.5">
              <MapPin className="w-4 h-4 text-accent-ink flex-shrink-0" />
              <span>Headquarters: Banjara Hills, Hyderabad, Telangana 500034</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Mail className="w-4 h-4 text-accent-ink flex-shrink-0" />
              <span>Secretariat: operations@iclt10cricket.com</span>
            </div>
          </div>
        </div>

        {/* 8 Franchises Column */}
        <div>
          <div className="font-bebas text-lg uppercase tracking-wider mb-4 text-accent-ink">
            8 FRANCHISES
          </div>
          <ul className="space-y-1 text-xs sm:text-sm font-semibold">
            {franchises.map((f) => (
              <li key={f.id}>
                <button
                  onClick={() => handleFranchiseClick(f.id)}
                  className="py-1 hover:text-accent-ink dark:hover:text-accent-ink transition text-left flex items-center gap-2 text-slate-700 dark:text-slate-300"
                >
                  <span className="w-1.5 h-1.5 rounded-none bg-accent" />
                  <span>{f.name} ({f.hub})</span>
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* Portals & Navigation */}
        <div>
          <div className="font-bebas text-lg uppercase tracking-wider mb-4 text-accent-ink dark:text-accent-ink">
            OFFICIAL PORTALS
          </div>
          <ul className="space-y-1 text-xs sm:text-sm font-semibold">
            <li>
              <button onClick={() => setCurrentPage('register-player')} className="py-1 hover:text-accent-ink dark:hover:text-white transition text-slate-700 dark:text-slate-300">
                Player Registration &amp; Trials
              </button>
            </li>
            <li>
              <button onClick={() => setCurrentPage('register-influencer')} className="py-1 hover:text-accent-ink dark:hover:text-white transition text-slate-700 dark:text-slate-300">
                Creator &amp; Influencer Hub
              </button>
            </li>
            <li>
              <button onClick={() => setCurrentPage('tracker')} className="py-1 hover:text-accent-ink dark:hover:text-white transition text-slate-700 dark:text-slate-300">
                Application Status Tracker
              </button>
            </li>
            <li>
              <button onClick={() => setCurrentPage('zones')} className="py-1 hover:text-accent-ink dark:hover:text-white transition text-slate-700 dark:text-slate-300">
                Districts &amp; Catchment Finder
              </button>
            </li>
            <li>
              <button onClick={() => setCurrentPage('tickets')} className="py-1 hover:text-accent-ink dark:hover:text-white transition text-slate-700 dark:text-slate-300">
                Box Office Tickets &amp; QR Entry
              </button>
            </li>
            <li>
              <button onClick={() => setCurrentPage('admin')} className="py-1 text-success dark:text-success font-bold transition hover:underline">
                Admin Scrutiny Console
              </button>
            </li>
          </ul>
        </div>

        {/* Governance & Policies */}
        <div>
          <div className="font-bebas text-lg uppercase tracking-wider mb-4 text-accent-ink dark:text-accent-ink">
            GOVERNANCE &amp; LEGAL
          </div>
          <ul className="space-y-1 text-xs sm:text-sm font-semibold">
            <li>
              <button onClick={() => setCurrentPage('about')} className="py-1 hover:text-accent-ink dark:hover:text-white transition text-slate-700 dark:text-slate-300">
                Tournament Governance &amp; Rules
              </button>
            </li>
            <li>
              <button onClick={() => setCurrentPage('help')} className="py-1 hover:text-accent-ink dark:hover:text-white transition text-slate-700 dark:text-slate-300">
                Anti-Corruption &amp; Integrity Code
              </button>
            </li>
            <li>
              <button onClick={() => setCurrentPage('help')} className="py-1 hover:text-accent-ink dark:hover:text-white transition text-slate-700 dark:text-slate-300">
                Grievance Redressal Cell
              </button>
            </li>
            <li>
              <button onClick={() => setCurrentPage('help')} className="py-1 hover:text-accent-ink dark:hover:text-white transition text-slate-700 dark:text-slate-300">
                Player Eligibility Master Matrix
              </button>
            </li>
            <li>
              <button onClick={() => setCurrentPage('sponsors')} className="py-1 hover:text-accent-ink dark:hover:text-white transition text-slate-700 dark:text-slate-300">
                Commercial Partnerships
              </button>
            </li>
          </ul>
        </div>

      </div>

      {/* Bottom Copyright Strip */}
      <div className="footer-bottom-strip border-t border-black/10 dark:border-white/10 py-5 px-4 sm:px-8 lg:px-12 xl:px-16 bg-[#D2DCF0] dark:bg-[#03060C] transition-colors duration-200">
        <div className="w-full flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-600 dark:text-slate-400 font-medium">
          <div>
            &copy; 2026 ICL T10 Official Digital Platform. All rights reserved.
          </div>
          <nav aria-label="Legal" className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
            <Link to="/legal/privacy" className="hover:text-accent-ink transition py-2 inline-block">Privacy</Link>
            <Link to="/legal/cookies" className="hover:text-accent-ink transition py-2 inline-block">Cookies</Link>
            <Link to="/legal/disclaimer" className="hover:text-accent-ink transition py-2 inline-block">Disclaimer</Link>
            <Link to="/legal/refunds" className="hover:text-accent-ink transition py-2 inline-block">Refunds</Link>
          </nav>
          <div className="flex items-center gap-2">
            <span>Powered by Kreeda Match Technologies</span>
            <span className="text-accent-ink font-black">#ICLT10</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
