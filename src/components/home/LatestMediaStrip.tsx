import React from 'react';
import { useApp } from '../../context/AppContext';
import { useNews } from '../../hooks/useLeagueData';
import { Newspaper, ChevronRight, Clock } from "lucide-react";

export const LatestMediaStrip: React.FC = () => {
  const { setCurrentPage } = useApp();
  const { items: news } = useNews();

  return (
    <section className="world-light grid-fx relative overflow-hidden w-full border-b border-[var(--kreeda-border-subtle)] px-4 sm:px-8 lg:px-12 xl:px-16 py-14 sm:py-20 lg:py-24">
      <span aria-hidden="true" className="watermark right-[-2%] top-6 hidden sm:block">NEWS</span>
      <div data-reveal="fade" className="mx-auto w-full max-w-7xl space-y-10 sm:space-y-12">
        
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="block h-1 w-12 bg-accent mb-3" aria-hidden="true" />
            <h2 className="font-bebas text-4xl sm:text-5xl lg:text-6xl leading-[0.98] tracking-wide text-[var(--kreeda-text-primary)]">
              LATEST FROM THE LEAGUE
            </h2>
            <p className="text-xs sm:text-sm md:text-base text-[var(--kreeda-text-secondary)] max-w-xl mt-1">
              Official press releases, franchise launches, and trial notifications across the Telugu states.
            </p>
          </div>

          <button
            onClick={() => setCurrentPage('media')}
            className="text-xs sm:text-sm font-bold text-accent-ink hover:text-accent-ink flex items-center gap-1.5 transition self-start md:self-auto uppercase tracking-wider"
          >
            <span>Visit Media Centre</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div data-stagger className="flex sm:grid overflow-x-auto sm:overflow-visible snap-x snap-mandatory sm:snap-none -mx-4 px-4 sm:mx-0 sm:px-0 pb-3 sm:pb-0 no-scrollbar sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {news.slice(0, 3).map((article, idx) => (
            <div
              key={article.id}
              data-reveal="zoom"
              onClick={() => setCurrentPage('media')}
              className={`glass-card-interactive group cursor-pointer overflow-hidden flex flex-col justify-between shrink-0 w-[82%] snap-start sm:w-auto border border-[var(--kreeda-border)] `}
            >
              <div className={`relative overflow-hidden bg-[var(--kreeda-surface-elevated)] h-44 sm:h-48`}>
                <img
                  src={article.imageUrl}
                  alt={article.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-95 text-transparent"
                  loading="lazy"
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = '/assets/media_season1_launch.jpg';
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent pointer-events-none" />
                <div className="absolute top-3.5 left-3.5">
                  <span className="px-2.5 py-1 rounded-none bg-white/95 dark:bg-black/85 backdrop-blur-md border border-accent/40 text-[10px] font-bold tracking-widest uppercase text-accent-ink dark:text-accent-ink shadow-md">
                    {article.category}
                  </span>
                </div>
              </div>

              <div className="p-5 space-y-3 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-3 text-xs text-[var(--kreeda-text-muted)] mb-2">
                    <span className="flex items-center gap-1.5 font-semibold text-accent-ink">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{article.readTime}</span>
                    </span>
                    <span>•</span>
                    <span>{article.date}</span>
                  </div>

                  <h3 className="text-base sm:text-lg font-bold text-[var(--kreeda-text-primary)] group-hover:text-accent-ink transition leading-snug">
                    {article.title}
                  </h3>

                  <p className="text-xs sm:text-sm text-[var(--kreeda-text-secondary)] mt-2 line-clamp-3 leading-relaxed">
                    {article.excerpt}
                  </p>
                </div>

                <div className="pt-4 border-t border-black/10 dark:border-white/10 flex items-center justify-between text-xs sm:text-sm font-bold text-accent-ink">
                  <span className="font-bebas text-base uppercase tracking-wider">Read Full Bulletin</span>
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
};
