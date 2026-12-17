import React, { useRef, useEffect } from 'react';
import { useApp } from '../../context/AppContext';

export const StadiumHeroScenery: React.FC = () => {
  const { theme } = useApp();
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.playbackRate = 0.95;
      videoRef.current.play().catch(() => {});
    }
  }, []);

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden select-none z-0">
      
      {/* High-Visibility Live Stadium Broadcast Video */}
      <div className="absolute inset-0 w-full h-full overflow-hidden">
        <video
          ref={videoRef}
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          poster="/assets/icl/banners/about-us-BG-image.webp"
          className="w-full h-full object-cover object-center transition-all duration-700 ease-out opacity-90 brightness-[1.0] contrast-[1.05] saturate-[1.12]" style={theme === 'light' ? { filter: 'brightness(1.12) saturate(0.95)' } : undefined}
        >
          <source src="/assets/stadium_ambient_loop.mp4" type="video/mp4" />
          <img
            src="/assets/icl/banners/about-us-BG-image.webp"
            alt="ICL Stadium Scenery"
            className="w-full h-full object-cover object-center"
          />
        </video>
      </div>

      {/* Atmospheric Theme-Adaptive Overlay */}
      <div
        className={`absolute inset-0 transition-opacity duration-500 ${
          theme === 'light'
            ? 'opacity-0'
            : 'opacity-100 bg-gradient-to-t from-black/70 via-black/30 to-black/45'
        }`}
      />
      {/* Light theme: bright ice-white wash so the hero blends with the page */}
      <div
        className={`absolute inset-0 transition-opacity duration-500 ${
          theme === 'light' ? 'opacity-100' : 'opacity-0'
        }`}
        style={{
          background:
            'linear-gradient(90deg, rgba(243,245,249,0.94) 0%, rgba(243,245,249,0.78) 38%, rgba(243,245,249,0.38) 70%, rgba(243,245,249,0.22) 100%), linear-gradient(180deg, rgba(243,245,249,0.35) 0%, rgba(243,245,249,0) 30%, rgba(243,245,249,0) 70%, #F3F5F9 100%)',
        }}
      />

      {/* Warm Stadium Floodlight Accent Glow */}
      <div className={`absolute top-0 left-1/2 -translate-x-1/2 w-[850px] h-[320px] bg-gradient-to-b from-[#FF5500]/18 via-[#F59E0B]/10 to-transparent blur-3xl pointer-events-none ${theme === 'light' ? 'opacity-30' : 'opacity-75'}`} />

    </div>
  );
};
