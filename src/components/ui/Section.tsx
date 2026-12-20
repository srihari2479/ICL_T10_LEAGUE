import React from 'react';

/**
 * Page rhythm shared by every module:
 *  - one vertical padding scale, one max width, one divider
 *  - `tone="alt"` gives alternating bands so neighbouring modules read as separate blocks
 */
export type Tone = 'base' | 'alt' | 'night' | 'ember';

interface SectionProps {
  id?: string;
  tone?: Tone;
  /** Giant outlined word behind the module: a landmark that tells you which module you are in. */
  watermark?: string;
  /** Cut the top edge at an angle so this world slides in over the previous one. */
  slant?: boolean;
  /**
   * Scroll-reveal entrance for the module's content wrapper. Use `'fade'` (opacity
   * only, no movement) when the module staggers its own cards, so the wrapper does
   * not compete with them; `'none'` opts out entirely.
   */
  reveal?: 'rise' | 'fade' | 'zoom' | 'left' | 'right' | 'rise-lg' | 'none';
  className?: string;
  children: React.ReactNode;
}

const WORLD: Record<Tone, string> = {
  base: 'world-light grid-fx',
  alt: 'world-light-alt grid-fx',
  night: 'arena adaptive grid-fx',
  ember: 'arena adaptive arena-ember grid-fx',
};

export const Section: React.FC<SectionProps> = ({ id, tone = 'base', watermark, slant, reveal = 'rise', className = '', children }) => (
  <section
    id={id}
    className={`relative isolate overflow-hidden w-full px-4 sm:px-8 lg:px-12 xl:px-16 py-14 sm:py-20 lg:py-24 ${WORLD[tone]} ${
      slant ? 'slant-top' : 'border-b border-[var(--kreeda-border-subtle)]'
    } ${className}`}
  >
    {watermark && (
      <span aria-hidden="true" className="watermark right-[-2%] top-6 hidden sm:block">
        {watermark}
      </span>
    )}
    <div
      {...(reveal === 'none' ? {} : { 'data-reveal': reveal })}
      className="mx-auto w-full max-w-7xl space-y-10 sm:space-y-12"
    >
      {children}
    </div>
  </section>
);

interface SectionHeaderProps {
  title: string;
  description?: string;
  /** Optional short note in sentence case; only use when it adds information the title does not. */
  note?: string;
  /** Right-aligned call to action (a button or link). */
  action?: React.ReactNode;
  align?: 'left' | 'center';
}

/**
 * Module header: a short accent rule marks where a new module starts, then title and one sentence.
 * No all-caps labels: structure comes from the rule, the alternating bands and the spacing.
 */
export const SectionHeader: React.FC<SectionHeaderProps> = ({ title, description, note, action, align = 'left' }) => (
  <header
    className={`flex flex-col gap-4 ${
      align === 'center' ? 'items-center text-center' : 'md:flex-row md:items-end md:justify-between'
    }`}
  >
    <div className={`space-y-3 ${align === 'center' ? 'max-w-3xl' : 'max-w-2xl'}`}>
      <span className={`rule-wipe block h-1 w-14 bg-accent ${align === 'center' ? 'mx-auto' : ''}`} aria-hidden="true" />
      {note && <p className="text-sm font-semibold text-accent-ink">{note}</p>}
      <h2 className="font-bebas text-4xl sm:text-5xl lg:text-6xl leading-[0.98] tracking-wide text-[var(--kreeda-text-primary)]">
        {title}
      </h2>
      {description && <p className="text-sm sm:text-base leading-relaxed text-[var(--kreeda-text-secondary)] max-w-prose">{description}</p>}
    </div>
    {action && <div className="flex-shrink-0">{action}</div>}
  </header>
);

/** Primary / secondary buttons so every module uses the same two CTA styles. */
const base = 'inline-flex items-center justify-center gap-2 px-6 py-3.5 text-xs sm:text-sm font-bold uppercase tracking-wider transition btn-tactile whitespace-nowrap';
export const buttonPrimary = `${base} bg-accent hover:bg-accent-hover text-[#070B14]`;
export const buttonSecondary = `${base} border border-[var(--kreeda-border)] text-[var(--kreeda-text-primary)] hover:border-accent hover:text-accent-ink bg-transparent`;

interface PageHeroProps {
  title: string;
  description?: string;
  /** Giant outlined word: the page's landmark. */
  watermark: string;
  /** Atmosphere photo, shown dark and low so the title stays the loudest thing. */
  image?: string;
  children?: React.ReactNode;
}

/**
 * Every page opens with the same floodlit banner, so you always know which module you are in.
 * Full-bleed, dark in both themes, with a different photograph and watermark per module.
 */
export const PageHero: React.FC<PageHeroProps> = ({ title, description, watermark, image, children }) => (
  <header className="arena grid-fx bleed relative overflow-hidden border-b border-white/10 px-4 sm:px-8 lg:px-12 xl:px-16 py-12 sm:py-16 lg:py-20">
    {image && (
      <img src={image} alt="" aria-hidden="true" className="absolute inset-0 -z-10 h-full w-full object-cover opacity-25 mix-blend-luminosity" />
    )}
    <span aria-hidden="true" className="watermark right-[-1%] bottom-[-1.5rem] hidden sm:block">{watermark}</span>
    <div data-reveal="rise" className="mx-auto w-full max-w-7xl space-y-4">
      <span className="rule-wipe block h-1 w-14 bg-accent" aria-hidden="true" />
      <h1 className="font-bebas text-5xl sm:text-6xl lg:text-7xl leading-[0.95] tracking-wide text-white max-w-4xl">{title}</h1>
      {description && <p className="max-w-2xl text-sm sm:text-base leading-relaxed text-[var(--kreeda-text-secondary)]">{description}</p>}
      {children}
    </div>
  </header>
);
