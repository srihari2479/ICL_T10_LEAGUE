import React, { useRef } from 'react';
import { Trophy, Award, Flame, Star } from 'lucide-react';
import { Section } from '../ui/Section';
import { useCountUp } from '../../hooks/useScrollReveal';

/** Counts a prize figure up (e.g. "₹50 Lakhs") when it scrolls into view. */
const AmountCount: React.FC<{ value: string }> = ({ value }) => {
  const ref = useRef<HTMLSpanElement>(null);
  useCountUp(ref, value);
  return <span ref={ref}>{value}</span>;
};

/**
 * Data visual rule: one accent, shown at different intensities.
 * `shade` drives both the card marker and the matching segment in the allocation bar,
 * so the legend is readable without introducing extra hues.
 */
const PRIZES = [
  { id: 'winners', rank: '1st', title: 'Tournament Winners', amount: '₹50 Lakhs', share: 50, shade: 'bg-accent', icon: Trophy,
    description: 'Championship silverware, gold medals and the winners purse presented at the grand finale.' },
  { id: 'runners', rank: '2nd', title: 'Runners-Up', amount: '₹25 Lakhs', share: 25, shade: 'bg-accent/70', icon: Award,
    description: 'Runner-up medallions and the podium purse for the losing finalists.' },
  { id: 'matches', rank: '31 matches', title: 'Man of the Match', amount: '₹15 Lakhs', share: 15, shade: 'bg-accent/45', icon: Flame,
    description: 'Recognises the Player of the Match awards across the 31 fixtures. Amounts follow the official prize regulations.' },
  { id: 'mvp', rank: 'Series', title: 'Man of the Series', amount: '₹10 Lakhs', share: 10, shade: 'bg-accent/25', icon: Star,
    description: 'Awarded to the most impactful player of Season 1, based on verified Kreeda match data.' },
] as const;

export const PrizePoolSection: React.FC = () => (
  <Section id="prize-pool" tone="ember" watermark="PRIZE" reveal="none">
    {/* The vault: the one big number, the trophy, and the split of the pool */}
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-6 items-center">
      <div data-reveal="rise-lg" className="lg:col-span-7 space-y-6">
        <span className="block h-1 w-14 bg-accent" aria-hidden="true" />
        <p className="text-sm sm:text-base font-semibold text-accent-ink">Season 1 prize pool</p>
        <h2 className="font-bebas leading-[0.82] tracking-wide text-white">
          <span className="block text-[5.5rem] sm:text-[9rem] lg:text-[11rem]">₹1 CRORE</span>
          <span className="block text-4xl sm:text-6xl lg:text-7xl text-outline text-white/80">ON THE LINE</span>
        </h2>
        <p className="max-w-xl text-sm sm:text-base leading-relaxed text-[var(--kreeda-text-secondary)]">
          A ₹1 crore purse shared across the champions, the finalists and the standout individual performers.
        </p>

        <div className="max-w-xl space-y-3 pt-2">
          <div className="flex h-4 w-full gap-1" role="img" aria-label="Prize pool allocation: 50% winners, 25% runners-up, 15% man of the match, 10% man of the series">
            {PRIZES.map((p) => (
              <div key={p.id} className={`${p.shade} first:rounded-l-sm last:rounded-r-sm`} style={{ width: `${p.share}%` }} title={`${p.title}: ${p.amount} (${p.share}%)`} />
            ))}
          </div>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs sm:text-sm text-[var(--kreeda-text-secondary)]">
            {PRIZES.map((p) => (
              <li key={p.id} className="flex items-center gap-2">
                <span className={`w-2.5 h-2.5 flex-shrink-0 ${p.shade}`} />
                <span>{p.title} <strong className="text-white">{p.share}%</strong></span>
              </li>
            ))}
          </ul>
          <p className="text-xs text-[var(--kreeda-text-muted)]">Governed under DPR Section 4.2 and paid via Kreeda Financial Escrow.</p>
        </div>
      </div>

      <div data-reveal="zoom" className="lg:col-span-5 relative flex justify-center">
        <div aria-hidden="true" className="absolute inset-0 m-auto h-72 w-72 sm:h-96 sm:w-96 rounded-full bg-accent/30 blur-[90px]" />
        <img
          src="/assets/trophy_icl.webp"
          alt="ICL T10 winged gold trophy"
          className="relative w-56 sm:w-72 lg:w-[22rem] object-contain drop-shadow-[0_30px_60px_rgba(0,0,0,0.6)]"
        />
      </div>
    </div>

    {/* Payout ladder: one aligned table, so rank, award, description, amount and share always line up */}
    <div data-stagger className="panel divide-y divide-white/10">
      {PRIZES.map((p, i) => {
        const Icon = p.icon;
        return (
          <article key={p.id} data-reveal="right" className={`grid grid-cols-[auto_1fr_auto] md:grid-cols-[3rem_14rem_1fr_11rem_9rem] items-center gap-x-4 gap-y-2 p-5 sm:px-7 ${i === 0 ? 'bg-accent/10' : ''}`}>
            <span className={`w-11 h-11 flex items-center justify-center ${i === 0 ? 'bg-accent text-white' : 'border border-white/20 text-accent-ink'}`}>
              <Icon className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <div className="font-bebas text-2xl leading-none tracking-wide text-white">{p.title}</div>
              <div className="mt-1 text-xs text-[var(--kreeda-text-muted)]">{p.rank}</div>
            </div>
            <div className="font-bebas text-3xl sm:text-4xl leading-none tracking-wide text-white text-right md:order-4 tabular-nums"><AmountCount value={p.amount} /></div>
            <p className="col-span-3 md:col-span-1 md:order-3 text-sm leading-relaxed text-[var(--kreeda-text-secondary)]">{p.description}</p>
            <div className="col-span-3 md:col-span-1 md:order-5">
              <div className="flex items-center justify-between text-xs text-[var(--kreeda-text-muted)] mb-1"><span>Share of pool</span><span className="text-white font-semibold">{p.share}%</span></div>
              <div className="h-1.5 bg-white/10"><div className={`rv-bar h-full ${p.shade}`} style={{ width: `${p.share}%` }} /></div>
            </div>
          </article>
        );
      })}
    </div>
    <p className="text-xs text-[var(--kreeda-text-muted)] max-w-3xl">
      Award schedule, eligibility, payment timelines and tax deductions are published in the official prize regulations before the tournament begins. Only awards in the approved prize plan are confirmed.
    </p>
  </Section>
);
