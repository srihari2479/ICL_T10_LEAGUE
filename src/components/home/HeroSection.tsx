import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { StadiumHeroScenery } from './StadiumHeroScenery';
import {
  Ticket,
  UserPlus,
  MapPin,
  ChevronRight,
  Calendar,
  Flame,
} from "lucide-react";

export const HeroSection: React.FC = () => {
  const { theme: _theme } = useApp();

  // Real countdown to the opening match, 25 Feb 2027 (IST)
  const OPENING = new Date('2027-02-25T00:00:00+05:30').getTime();
  const calc = () => {
    const d = Math.max(0, OPENING - Date.now());
    return {
      days: Math.floor(d / 86400000),
      hours: Math.floor((d % 86400000) / 3600000),
      minutes: Math.floor((d % 3600000) / 60000),
      seconds: Math.floor((d % 60000) / 1000),
    };
  };
  const [timeLeft, setTimeLeft] = useState(calc);

  useEffect(() => {
    const timer = setInterval(() => setTimeLeft(calc()), 1000);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <section className="keep-dark relative overflow-hidden w-full pt-4 sm:pt-6 pb-8 sm:pb-12 px-4 sm:px-8 lg:px-12 xl:px-16 border-b border-black/10 dark:border-white/10 min-h-[540px] lg:min-h-[560px] flex items-center">
      
      {/* High-Visibility Live Stadium Scenery Video/Motion Backdrop */}
      <StadiumHeroScenery />

      <div className="w-full relative z-10 space-y-4 sm:space-y-5 max-w-[88rem] mx-auto">
        
        {/* Floating Season 1 Pill Badge - Clean, Single Line Glass Strip */}
        <div className="flex justify-center lg:justify-start">
          <div className="inline-flex items-center gap-1.5 xs:gap-2 px-2.5 xs:px-3 sm:px-4 py-1 sm:py-1.5 rounded-none bg-black/60 backdrop-blur-xl border border-amber-500/50 shadow-lg text-white max-w-full">
            <span className="flex h-1.5 w-1.5 xs:h-2 xs:w-2 rounded-none bg-[#FF5500] animate-ping flex-shrink-0" />
            <span className="text-[#FF5500] font-bebas text-[11px] xs:text-xs sm:text-base tracking-wider xs:tracking-widest uppercase whitespace-nowrap">
              SEASON 1 LAUNCH
            </span>
            <span className="text-white/40">•</span>
            <span className="text-slate-200 font-bold text-[10px] sm:text-xs uppercase tracking-wider xs:whitespace-nowrap">
              Andhra Pradesh &amp; Telangana
            </span>
          </div>
        </div>

        {/* Completely Container-less Fluid Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
          
          {/* Left 7 Columns: Floating Typography & Primary CTAs */}
          <div className="lg:col-span-7 space-y-4 sm:space-y-5 text-center lg:text-left">
            
            <div className="space-y-2 sm:space-y-3">
              <div className="inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-none bg-black/55 border border-[#FF5500]/60 text-[#FF8A4D] font-bold text-xs sm:text-sm uppercase tracking-widest backdrop-blur-md">
                <Flame className="w-3.5 h-3.5 text-[#FF5500]" />
                <span>T10 TELUGU CHAMPIONSHIP</span>
              </div>

              <h1 className="hero-title font-extrabold tracking-tight leading-[1.08] text-3xl xs:text-4xl sm:text-5xl md:text-6xl lg:text-[3.6rem] xl:text-[4.25rem]">
                <span className="hero-title-line">The Influencer Cricket League of</span>
                <span className="hero-title-line hero-title-shine">Telangana and Andhra Pradesh</span>
              </h1>
              <p className="text-lg sm:text-2xl font-semibold text-white/95 drop-shadow-[0_2px_12px_rgba(0,0,0,0.85)]">
                Join the battle for <span className="text-[#FFB020]">Telugu cricket pride &amp; glory</span>
              </p>

              <p className="text-sm sm:text-lg md:text-xl lg:text-[1.35rem] text-slate-100 max-w-2xl mx-auto lg:mx-0 font-medium leading-relaxed drop-shadow-[0_2px_12px_rgba(0,0,0,0.85)] pt-0.5">
                8 Regional Franchises. 54 Catchment Districts. 10 Explosive Overs. The official grassroots-to-floodlights cricket league uniting millions of Telugu fans.
              </p>
            </div>

            {/* High Impact Primary Actions (Mobile-Optimized Grid, Desktop-Unified Single Line) */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center lg:justify-start gap-2.5 sm:gap-3 pt-1 w-full max-w-md lg:max-w-none mx-auto lg:mx-0">
              <Link
                to="/register-player"
                className="h-12 sm:h-14 px-6 sm:px-8 rounded-none bg-gradient-to-r from-[#FF5500] to-[#FF661A] hover:brightness-110 text-white font-bold text-sm sm:text-base uppercase tracking-wider flex items-center justify-center gap-2 shadow-orange-glow btn-tactile border border-white/20 whitespace-nowrap flex-shrink-0"
              >
                <UserPlus className="w-4 h-4 text-white flex-shrink-0" />
                <span className="whitespace-nowrap">Register for Trials</span>
              </Link>

              <div className="grid grid-cols-2 gap-2 w-full sm:flex sm:w-auto sm:items-center sm:gap-3 flex-shrink-0">
                <Link
                  to="/tickets"
                  className="h-12 sm:h-14 px-2.5 xs:px-4 sm:px-6 rounded-none bg-black/40 hover:bg-black/60 backdrop-blur-xl border border-white/25 text-white font-bold text-xs xs:text-sm sm:text-base flex items-center justify-center gap-1 xs:gap-1.5 shadow-lg btn-tactile transition-all whitespace-nowrap"
                >
                  <Ticket className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#FF5500] flex-shrink-0" />
                  <span className="whitespace-nowrap">Tickets</span>
                </Link>

                <Link
                  to="/districts"
                  className="h-12 sm:h-14 px-2 xs:px-4 sm:px-6 rounded-none bg-black/30 hover:bg-[#FF5500]/20 backdrop-blur-md border border-[#FF5500]/40 text-[#FFCD80] font-bold text-xs xs:text-sm sm:text-base flex items-center justify-center gap-1 transition btn-tactile whitespace-nowrap"
                >
                  <MapPin className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#FF5500] flex-shrink-0" />
                  <span className="whitespace-nowrap">My District</span>
                  <ChevronRight className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#FF5500] flex-shrink-0" />
                </Link>
              </div>
            </div>

            {/* Key Assurance Badges */}
            <div className="pt-1 flex flex-wrap items-center justify-center lg:justify-start gap-x-3.5 gap-y-1 text-xs sm:text-sm text-slate-200 font-semibold drop-shadow-[0_2px_6px_rgba(0,0,0,0.8)]">
              <span className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-none bg-[#10B981] shadow-[0_0_8px_#10B981] flex-shrink-0" />
                <span>District Catchment Routing</span>
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-none bg-[#FF5500] shadow-[0_0_8px_#FF5500] flex-shrink-0" />
                <span>Kreeda App Telemetry</span>
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-none bg-[#F59E0B] shadow-[0_0_8px_#F59E0B] flex-shrink-0" />
                <span>QR E-Tickets</span>
              </span>
            </div>

          </div>

          {/* Right 5 Columns: Container-less 3D Trophy Showcase & Telemetry Countdown */}
          <div className="lg:col-span-5 flex flex-col items-center justify-center relative select-none pt-2 lg:pt-0">
            
            {/* Ambient Spotlight & Halo behind Trophy */}
            <div className="absolute -top-10 w-72 sm:w-96 h-72 sm:h-96 bg-[radial-gradient(circle_at_center,rgba(245,158,11,0.25)_0%,rgba(255,85,0,0.12)_45%,transparent_70%)] pointer-events-none blur-2xl animate-pulse-subtle" />

            {/* Single Official Championship Trophy & ₹1 Crore Prize Pool Badge with Continuous Glowing Border & Light Blink Animation */}
            <a 
              href="#prize-pool"
              className="trophy-badge-glow mb-2 px-3 sm:px-4 py-1 sm:py-1.5 rounded-none bg-black/60 backdrop-blur-xl border-2 flex items-center gap-2 transition-all duration-300 hover:scale-105 active:scale-95 group cursor-pointer max-w-full"
            >
              <span className="relative flex h-2 w-2 flex-shrink-0">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-none bg-amber-400 opacity-80" />
                <span className="relative inline-flex rounded-none h-2 w-2 bg-amber-400" />
              </span>

              <span className="font-bebas text-sm sm:text-xl tracking-wider uppercase text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-yellow-100 to-amber-400 font-black whitespace-nowrap">
                ₹1 CRORE PRIZE POOL
              </span>

              <span className="text-white/40">•</span>

              <span className="text-[11px] sm:text-sm text-slate-200 font-bold uppercase tracking-wider whitespace-nowrap">
                1 TROPHY • 8 TEAMS
              </span>
            </a>

            {/* 3D Trophy Asset Display (Container-less Broadcast Stage) */}
            <div className="relative w-full max-w-[260px] xs:max-w-[300px] sm:max-w-[380px] lg:max-w-[480px] flex flex-col items-center justify-center py-1 sm:py-2 group">
              
              {/* Grand 3D Championship Trophy Asset with clean alpha */}
              <img 
                src="/assets/trophy.webp?v=4" 
                alt="ICL T10 Official Championship Silverware" 
                className="w-auto h-48 xs:h-56 sm:h-80 md:h-96 lg:h-[26rem] object-contain filter drop-shadow-[0_20px_40px_rgba(0,0,0,0.7)] group-hover:scale-105 transition-transform duration-500 relative z-10" 
              />

              {/* Broadcast Stage Soft Contact Shadow & Ground Glow */}
              <div className="w-36 xs:w-48 sm:w-60 h-3.5 sm:h-4 bg-black/70 rounded-none blur-md -mt-2 relative z-0" />
              <div className="w-52 xs:w-64 sm:w-76 h-6 sm:h-8 bg-[radial-gradient(ellipse_at_center,rgba(245,158,11,0.35)_0%,rgba(255,85,0,0.15)_40%,transparent_75%)] rounded-none blur-lg -mt-3 relative z-0 pointer-events-none" />
            </div>

            {/* Container-less Floating Telemetry Countdown Bar */}
            <div className="w-full max-w-xs sm:max-w-lg mt-1.5 sm:mt-2 p-3 sm:p-4 rounded-none bg-black/50 backdrop-blur-xl border border-white/20 shadow-2xl space-y-1.5 sm:space-y-2">
              
              <div className="flex items-center justify-between text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-300 px-1">
                <span className="flex items-center gap-1.5 text-amber-400">
                  <Calendar className="w-3.5 h-3.5 text-[#FF5500]" />
                  <span>Countdown to Opening Day</span>
                </span>
                <span className="text-[#FF5500] font-black font-bebas text-sm sm:text-lg tracking-wider">25 Feb – 7 Mar 2027</span>
              </div>

              {/* 4 Sleek Telemetry Cells */}
              <div className="grid grid-cols-4 gap-1.5 sm:gap-2 text-center">
                <div className="py-1 px-1.5 sm:py-1.5 sm:px-2 rounded-none bg-white/10 border border-white/15 backdrop-blur-sm">
                  <div className="font-bebas text-xl sm:text-4xl text-[#FF5500] leading-none">{timeLeft.days}</div>
                  <span className="text-[11px] sm:text-xs uppercase font-bold text-slate-300 tracking-wider">Days</span>
                </div>
                <div className="py-1 px-1.5 sm:py-1.5 sm:px-2 rounded-none bg-white/10 border border-white/15 backdrop-blur-sm">
                  <div className="font-bebas text-xl sm:text-4xl text-white leading-none">{timeLeft.hours}</div>
                  <span className="text-[11px] sm:text-xs uppercase font-bold text-slate-300 tracking-wider">Hours</span>
                </div>
                <div className="py-1 px-1.5 sm:py-1.5 sm:px-2 rounded-none bg-white/10 border border-white/15 backdrop-blur-sm">
                  <div className="font-bebas text-xl sm:text-4xl text-white leading-none">{timeLeft.minutes}</div>
                  <span className="text-[11px] sm:text-xs uppercase font-bold text-slate-300 tracking-wider">Mins</span>
                </div>
                <div className="py-1 px-1.5 sm:py-1.5 sm:px-2 rounded-none bg-white/10 border border-white/15 backdrop-blur-sm">
                  <div className="font-bebas text-xl sm:text-4xl text-amber-400 leading-none">{timeLeft.seconds}</div>
                  <span className="text-[11px] sm:text-xs uppercase font-bold text-slate-300 tracking-wider">Secs</span>
                </div>
              </div>

            </div>

          </div>

        </div>

      </div>
    </section>
  );
};
