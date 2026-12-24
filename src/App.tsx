import { lazy, Suspense, useEffect, useLayoutEffect, type ComponentType } from 'react';
import { Routes, Route, useLocation, useNavigate } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import { initPageBehaviors } from './behaviors';
import { initForms, setNavigator } from './behaviors/forms';

import Home, * as HomeM from './pages/Home';
import About, * as AboutM from './pages/About';
import Players, * as PlayersM from './pages/Players';
import PlayerRegistration, * as RegM from './pages/PlayerRegistration';
import Franchise, * as FranchiseM from './pages/Franchise';
import Partnerships, * as PartnershipsM from './pages/Partnerships';
import Sponsorship, * as SponsorshipM from './pages/Sponsorship';
import TeamSponsorship, * as TeamM from './pages/TeamSponsorship';
import CreatorCampaigns, * as CreatorM from './pages/CreatorCampaigns';
import MediaPartners, * as MediaM from './pages/MediaPartners';
import Venues, * as VenuesM from './pages/Venues';
import Hyderabad, * as HydM from './pages/Hyderabad';
import Amaravati, * as AmrM from './pages/Amaravati';
import ComingSoonSeason1, * as CsSeasonM from './pages/ComingSoonSeason1';
import ComingSoonNews, * as CsNewsM from './pages/ComingSoonNews';
import Privacy, * as PrivacyM from './pages/Privacy';
import Terms, * as TermsM from './pages/Terms';
import Cookie, * as CookieM from './pages/Cookie';
import Disclaimer, * as DisclaimerM from './pages/Disclaimer';
import Refund, * as RefundM from './pages/Refund';
import Videos, * as VideosM from './pages/Videos';
import Matches, * as MatchesM from './pages/Matches';
import Teams, * as TeamsM from './pages/Teams';
import Stats, * as StatsM from './pages/Stats';
import Auction, * as AuctionM from './pages/Auction';
import NotFound, * as NotFoundM from './pages/NotFound';

// Login, player dashboard and admin console load on demand so the marketing site stays light.
const PortalApp = lazy(() => import('./portal/PortalApp'));

interface PageModule { mainClass: string; mainStyle?: React.CSSProperties; meta: { title: string; description: string } }
interface PageDef { Page: ComponentType; m: PageModule }
const def = (Page: ComponentType, m: PageModule): PageDef => ({ Page, m });

const PAGES = {
  videos: def(Videos, VideosM), matches: def(Matches, MatchesM), teams: def(Teams, TeamsM), stats: def(Stats, StatsM), auction: def(Auction, AuctionM),
  home: def(Home, HomeM), about: def(About, AboutM), players: def(Players, PlayersM),
  registration: def(PlayerRegistration, RegM), franchise: def(Franchise, FranchiseM),
  partnerships: def(Partnerships, PartnershipsM), sponsorship: def(Sponsorship, SponsorshipM),
  team: def(TeamSponsorship, TeamM), celeb: def(CreatorCampaigns, CreatorM),
  media: def(MediaPartners, MediaM), venues: def(Venues, VenuesM), hyderabad: def(Hyderabad, HydM),
  amaravati: def(Amaravati, AmrM), csSeason: def(ComingSoonSeason1, CsSeasonM), csNews: def(ComingSoonNews, CsNewsM),
  privacy: def(Privacy, PrivacyM), terms: def(Terms, TermsM), cookie: def(Cookie, CookieM),
  disclaimer: def(Disclaimer, DisclaimerM), refund: def(Refund, RefundM), notFound: def(NotFound, NotFoundM),
};

let navigations = 0;

function setMeta(name: string, content: string, attr: 'name' | 'property' = 'name') {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${name}"]`);
  if (!el) { el = document.createElement('meta'); el.setAttribute(attr, name); document.head.appendChild(el); }
  el.setAttribute('content', content);
}

function PageView({ page }: { page: PageDef }) {
  const { pathname, search, hash } = useLocation();
  const { Page, m } = page;

  useLayoutEffect(() => {
    document.title = m.meta.title;
    setMeta('description', m.meta.description);
    setMeta('og:title', m.meta.title, 'property');
    setMeta('og:description', m.meta.description, 'property');
    const main = document.getElementById('main');
    if (!hash) {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
    }
    if (navigations++ > 0 && main) {
      main.classList.remove('tat-page-enter');
      void main.offsetWidth;
      main.classList.add('tat-page-enter');
    }
  }, [pathname, search, m, hash]);

  useEffect(() => {
    if (!hash) return;
    const id = decodeURIComponent(hash.slice(1));
    const t = window.setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'auto' }), 60);
    return () => window.clearTimeout(t);
  }, [pathname, hash]);

  useEffect(() => initPageBehaviors(), [pathname, search]);

  return (
    <main id="main" className={m.mainClass} style={m.mainStyle}>
      <Page />
    </main>
  );
}

export default function App() {
  const navigate = useNavigate();
  const { search, pathname } = useLocation();

  useEffect(() => { setNavigator((p) => navigate(p)); return initForms(); }, [navigate]);

  // Delegated link handling: SPA navigation for internal links, smooth in-page scrolling for #anchors.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.('a');
      if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (a.hasAttribute('data-form') || a.hasAttribute('data-modal-close') || a.hasAttribute('download')) return;
      if (a.target && a.target !== '_self') return;
      const href = a.getAttribute('href');
      if (!href) return;
      if (href.startsWith('#') && href.length > 1) {
        const el = document.getElementById(href.slice(1));
        if (el) { e.preventDefault(); el.scrollIntoView({ behavior: 'smooth' }); }
        return;
      }
      if (href.startsWith('/') && !href.startsWith('//')) {
        const url = new URL(a.href, window.location.href);
        e.preventDefault();
        if (url.pathname === window.location.pathname && url.search === window.location.search && !url.hash) {
          window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
        } else {
          navigate(url.pathname + url.search + url.hash);
        }
      }
    };
    document.addEventListener('click', onClick, { capture: true });
    return () => document.removeEventListener('click', onClick, { capture: true });
  }, [navigate]);

  if (/^\/(login|portal|admin)(\/|$)/.test(pathname)) {
    return <Suspense fallback={<div style={{ minHeight: '100vh', background: '#011238' }} />}><PortalApp /></Suspense>;
  }

  const coming = new URLSearchParams(search).get('page') === 'news' ? PAGES.csNews : PAGES.csSeason;

  return (
    <>
      <a className="skip-link" href="#main">Skip to main content</a>
      <Header />
      <Routes>
        <Route path="/" element={<PageView page={PAGES.home} />} />
        <Route path="/about" element={<PageView page={PAGES.about} />} />
        <Route path="/players" element={<PageView page={PAGES.players} />} />
        <Route path="/player-registration" element={<PageView page={PAGES.registration} />} />
        <Route path="/franchise" element={<PageView page={PAGES.franchise} />} />
        <Route path="/partnerships" element={<PageView page={PAGES.partnerships} />} />
        <Route path="/sponsorship" element={<PageView page={PAGES.sponsorship} />} />
        <Route path="/team-sponsorship" element={<PageView page={PAGES.team} />} />
        <Route path="/creator-campaigns" element={<PageView page={PAGES.celeb} />} />
        <Route path="/media-partners" element={<PageView page={PAGES.media} />} />
        <Route path="/venues" element={<PageView page={PAGES.venues} />} />
        <Route path="/hyderabad" element={<PageView page={PAGES.hyderabad} />} />
        <Route path="/amaravati" element={<PageView page={PAGES.amaravati} />} />
        <Route path="/coming-soon" element={<PageView page={coming} />} />
        <Route path="/privacy-policy" element={<PageView page={PAGES.privacy} />} />
        <Route path="/terms-and-conditions" element={<PageView page={PAGES.terms} />} />
        <Route path="/cookie-policy" element={<PageView page={PAGES.cookie} />} />
        <Route path="/disclaimer" element={<PageView page={PAGES.disclaimer} />} />
        <Route path="/refund-and-cancellation-policy" element={<PageView page={PAGES.refund} />} />
        <Route path="/videos" element={<PageView page={PAGES.videos} />} />
        <Route path="/matches" element={<PageView page={PAGES.matches} />} />
        <Route path="/teams" element={<PageView page={PAGES.teams} />} />
        <Route path="/stats" element={<PageView page={PAGES.stats} />} />
        <Route path="/auction" element={<PageView page={PAGES.auction} />} />
        <Route path="*" element={<PageView page={PAGES.notFound} />} />
      </Routes>
      <Footer />
    </>
  );
}
