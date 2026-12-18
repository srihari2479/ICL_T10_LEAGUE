import React, { useRef, useEffect, useState } from 'react';
import { useApp } from '../../context/AppContext';

const DARK_VIDEO = '/assets/stadium_ambient_loop.mp4';
const DARK_POSTER = '/assets/icl/banners/about-us-BG-image.webp';
const LIGHT_VIDEO = '/assets/stadium_daylight_loop.mp4';
const LIGHT_POSTER = '/assets/hero_light_bg.jpg';

export const StadiumHeroScenery: React.FC = () => {
  const { theme } = useApp();
  const isLight = theme === 'light';
  const videoRef = useRef<HTMLVideoElement | null>(null);

  // Respect "reduce motion": show the still poster instead of a looping video.
  const [reduceMotion, setReduceMotion] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduceMotion(mq.matches);
    const onChange = () => setReduceMotion(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const videoSrc = isLight ? LIGHT_VIDEO : DARK_VIDEO;
  const poster = isLight ? LIGHT_POSTER : DARK_POSTER;

  useEffect(() => {
    const v = videoRef.current;
    if (v) {
      v.playbackRate = isLight ? 1 : 0.95;
      v.play().catch(() => {});
    }
  }, [videoSrc, isLight]);

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden select-none z-0">

      {/* Theme-specific hero video: night stadium (dark) / daylight stadium (light) */}
      <div className="absolute inset-0 w-full h-full overflow-hidden bg-[#0A0F1D]" style={isLight ? { background: '#dfe9f5' } : undefined}>
        {reduceMotion || isLight ? (
          <img src={poster} alt="ICL Stadium Scenery" className={`w-full h-full object-cover ${isLight && !reduceMotion ? 'object-[60%_center] hero-drift' : isLight ? 'object-[60%_center]' : 'object-center'}`} />
        ) : (
          <video
            key={videoSrc}
            ref={videoRef}
            autoPlay
            loop
            muted
            playsInline
            preload="auto"
            poster={poster}
            className={`w-full h-full object-cover object-center animate-[heroFade_0.9s_ease-out] ${
              isLight
                ? 'brightness-[1.02] saturate-[1.08]'
                : 'opacity-90 brightness-[1.0] contrast-[1.05] saturate-[1.12]'
            }`}
          >
            <source src={videoSrc} type="video/mp4" />
          </video>
        )}
      </div>

      {/* Light, even tint for text contrast (lighter than the night version) */}
      <div
        className={`absolute inset-0 transition-colors duration-500 bg-gradient-to-t ${
          isLight
            ? 'from-black/40 via-black/5 to-black/10 [background-image:linear-gradient(to_right,rgba(7,11,30,0.55),transparent_65%)]'
            : 'from-black/70 via-black/30 to-black/45'
        }`}
      />

      {/* Warm floodlight accent (dark only) */}
      <div
        className={`absolute top-0 left-1/2 -translate-x-1/2 w-[850px] h-[320px] bg-gradient-to-b from-[#FF5500]/18 via-[#F59E0B]/10 to-transparent blur-3xl pointer-events-none ${
          isLight ? 'opacity-30' : 'opacity-75'
        }`}
      />
    </div>
  );
};
