import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Calendar, ShieldCheck, Users } from 'lucide-react';

const SQUAD_STEPS = [
  {
    num: '01',
    title: 'Register your profile',
    desc: 'Submit your cricketing role, batting/bowling style, and native district residency online.',
  },
  {
    num: '02',
    title: 'Play open district trials',
    desc: 'Demonstrate power-hitting, bowling speed, and match awareness before state selectors.',
  },
  {
    num: '03',
    title: 'Enter the auction draft',
    desc: 'Shortlisted players enter the regional pool evaluated by all 8 franchise scouts.',
  },
  {
    num: '04',
    title: 'Join an ICL squad',
    desc: 'Earn your franchise orange jersey, matchday broadcast spotlight, and Kreeda stats.',
  },
];

const ELIGIBILITY_ITEMS = [
  'Open to street, club, and district-level players across Andhra Pradesh & Telangana',
  'Minimum age 16 years with valid regional residency proof (Aadhaar / Voter ID)',
  'Automated district-to-franchise catchment mapping for transparent evaluation',
  'All skill categories welcome: Batters, Fast Bowlers, Spinners, All-Rounders & Keepers',
];

export const AboutLeagueBand: React.FC = () => {
  return (
    <>
      {/* Section 3: About ICL T10 Split (mirrored from tat10 about-league + tennis-league assets) */}
      <section className="relative overflow-hidden border-b border-black/10 dark:border-white/10 bg-[var(--kreeda-surface)]/45 py-12 sm:py-16 lg:py-20 px-4 sm:px-8 lg:px-12 xl:px-16 transition-colors duration-200">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.06] dark:opacity-[0.14] bg-cover bg-center"
          style={{ backgroundImage: "url('/assets/icl/banners/tennis-league-bg.webp')" }}
        />

        <div className="relative max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-6 space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-none bg-[#FF5500]/15 border border-[#FF5500]/35 text-[#FF5500] text-xs font-extrabold uppercase tracking-widest">
              <span>ABOUT ICL T10</span>
            </div>

            <h2 className="font-bebas text-3xl sm:text-5xl text-[var(--kreeda-text-primary)] tracking-wide leading-[0.95]">
              FROM LOCAL GROUNDS TO <span className="text-[#FF5500]">FLOODLIGHT STADIUMS</span>
            </h2>

            <p className="text-sm sm:text-base text-[var(--kreeda-text-secondary)] leading-relaxed font-medium">
              Indian Champions League T10 unites 8 powerhouse franchises and 45+ catchment districts across Andhra Pradesh and Telangana in a rapid-fire 10-over format. Every gully and district star gets an equal pathway to broadcast floodlights.
            </p>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <div className="rounded-none border border-black/10 dark:border-white/10 bg-[var(--kreeda-surface)] p-3.5">
                <div className="font-bebas text-2xl text-[#FF5500] leading-none">60 BALLS</div>
                <div className="text-xs text-[var(--kreeda-text-secondary)] mt-1">90-minute nonstop T10 action</div>
              </div>
              <div className="rounded-none border border-black/10 dark:border-white/10 bg-[var(--kreeda-surface)] p-3.5">
                <div className="font-bebas text-2xl text-[#F59E0B] leading-none">100% VERIFIED</div>
                <div className="text-xs text-[var(--kreeda-text-secondary)] mt-1">Aadhaar catchment &amp; Kreeda stats</div>
              </div>
            </div>

            <div className="pt-2 flex flex-wrap gap-3">
              <Link
                to="/about"
                className="px-5 py-3 rounded-none bg-gradient-to-r from-[#FF5500] to-[#FF661A] text-white font-bold text-xs sm:text-sm uppercase tracking-wider inline-flex items-center gap-2 shadow-orange-glow btn-tactile"
              >
                <span>Read More About ICL T10</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/players"
                className="px-5 py-3 rounded-none border border-black/15 dark:border-white/20 bg-[var(--kreeda-surface)] text-[var(--kreeda-text-primary)] hover:border-[#FF5500] font-bold text-xs sm:text-sm uppercase tracking-wider inline-flex items-center gap-2 btn-tactile"
              >
                <span>Player Pathway</span>
                <ArrowRight className="w-4 h-4 text-[#FF5500]" />
              </Link>
            </div>
          </div>

          {/* Right Overlapping Grassroots + ICL Stadium Visual */}
          <div className="lg:col-span-6 relative pb-14 sm:pb-16">
            <div className="ml-auto w-[86%] sm:w-[82%] rounded-none overflow-hidden border border-black/10 dark:border-white/15 bg-[#0A0F1D] shadow-2xl">
              <img
                src="/assets/icl/banners/local-ground-bg.webp"
                alt="Grassroots Tennis & Hard-Ball Cricket Ground"
                className="w-full aspect-[4/3] object-cover"
              />
            </div>
            <div className="absolute bottom-0 left-0 w-[68%] sm:w-[62%] rounded-none overflow-hidden border-2 border-[#FF5500] bg-[#0A0F1D] shadow-2xl">
              <img
                src="/assets/icl/banners/tennis-league-stadium.webp"
                alt="ICL T10 Stadium Arena"
                className="w-full aspect-[16/10] object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Section 4: Franchise Squad 4-Step Pathway (mirrored from tat10 franchise-squad) */}
      <section className="relative overflow-hidden border-b border-white/10 bg-[#0A0F1D] text-white py-12 sm:py-16 px-4 sm:px-8 lg:px-12 xl:px-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-20 bg-cover bg-center"
          style={{ backgroundImage: "url('/assets/icl/banners/franchise-squad-bg.webp')" }}
        />

        <div className="relative max-w-7xl mx-auto space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#FF5500] mb-1">
                <Users className="w-4 h-4 text-[#F59E0B]" />
                <span>PATHWAY TO THE SQUAD</span>
              </div>
              <h2 className="font-bebas text-3xl sm:text-5xl tracking-wide text-white">
                FOUR STEPS FROM TRIALS TO STADIUM JERSEY
              </h2>
            </div>
            <Link
              to="/register-player"
              className="self-start md:self-auto px-5 py-2.5 rounded-none bg-[#FF5500] hover:bg-[#FF661A] text-white font-bold text-xs sm:text-sm uppercase tracking-wider inline-flex items-center gap-2 btn-tactile"
            >
              <span>Start Your Player Profile</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {SQUAD_STEPS.map((st) => (
              <div
                key={st.num}
                className="rounded-none border border-white/15 bg-white/[0.04] backdrop-blur-md p-5 space-y-2.5 hover:border-[#FF5500] transition-colors"
              >
                <div className="font-bebas text-3xl text-[#FF5500] leading-none">{st.num}</div>
                <h3 className="font-bebas text-2xl tracking-wide text-white">{st.title}</h3>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{st.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 5: Selection Trials & Eligibility Split */}
      <section className="py-12 sm:py-16 w-full px-4 sm:px-8 lg:px-12 xl:px-16 border-b border-black/10 dark:border-white/10 bg-[var(--kreeda-bg)] transition-colors duration-200">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-7 rounded-none border border-black/10 dark:border-white/10 bg-[var(--kreeda-surface)] p-6 sm:p-8 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#FF5500]">
                <ShieldCheck className="w-4 h-4 text-[#F59E0B]" />
                <span>SEASON 1 SELECTION TRIALS</span>
              </div>
              <h2 className="font-bebas text-3xl sm:text-4xl text-[var(--kreeda-text-primary)] tracking-wide">
                PLAYER ELIGIBILITY &amp; CATCHMENT TRIALS
              </h2>
              <div className="space-y-2.5">
                {ELIGIBILITY_ITEMS.map((item) => (
                  <div key={item} className="flex items-start gap-2.5 text-xs sm:text-sm text-[var(--kreeda-text-secondary)]">
                    <CheckCircle2 className="w-4 h-4 text-[#FF5500] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                to="/register-player"
                className="px-5 py-3 rounded-none bg-gradient-to-r from-[#FF5500] to-[#FF661A] text-white font-bold text-xs sm:text-sm uppercase tracking-wider inline-flex items-center gap-2 shadow-orange-glow btn-tactile"
              >
                <span>Register Now</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/players"
                className="px-5 py-3 rounded-none border border-black/15 dark:border-white/15 bg-[var(--kreeda-surface-elevated)] text-[var(--kreeda-text-primary)] hover:border-[#FF5500] font-bold text-xs sm:text-sm uppercase tracking-wider inline-flex items-center gap-2"
              >
                <span>Explore Trial Pathway</span>
              </Link>
            </div>
          </div>

          <aside className="lg:col-span-5 rounded-none border border-[#FF5500]/35 bg-[#0B1224] text-white p-6 sm:p-8 flex flex-col justify-between space-y-5">
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#F59E0B]">
                <Calendar className="w-4 h-4 text-[#FF5500]" />
                <span>SCOUTING &amp; DRAFT BRIEFING</span>
              </div>
              <div className="border-b border-white/10 pb-4">
                <h3 className="font-bebas text-2xl tracking-wide text-white">TRIAL DATES &amp; REGIONAL HUBS</h3>
                <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                  8 dedicated selection trial hubs across Visakhapatnam, Amaravati, Tirupati, Kadapa, Hyderabad, Warangal, Nizamabad, and Mahabubnagar.
                </p>
              </div>
              <div>
                <h3 className="font-bebas text-2xl tracking-wide text-white">HOW THE DRAFT WORKS</h3>
                <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                  Shortlisted performers enter the official ICL T10 player draft pool where franchise owners build balanced 16-player squads.
                </p>
              </div>
            </div>

            <Link
              to="/districts"
              className="w-full py-3 px-4 rounded-none bg-white/10 hover:bg-[#FF5500] border border-white/20 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-between transition"
            >
              <span>Check Your Assigned District Hub</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </aside>
        </div>
      </section>
    </>
  );
};
