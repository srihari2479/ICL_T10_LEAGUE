import React, { useEffect, useRef, useState } from 'react';
import { Check, Palette } from 'lucide-react';
import { useApp, ThemeChoice } from '../../context/AppContext';

/** The Blue & White theme is built but hidden from the UI. Set to true to show the three-theme selector again. */
export const ENABLE_BLUE_THEME = false;

export const THEME_OPTIONS: { id: ThemeChoice; label: string; hint: string; swatch: [string, string] }[] = [
  { id: 'light', label: 'Light', hint: 'Pale blue and navy', swatch: ['#E8EDF7', '#FF5500'] },
  { id: 'dark', label: 'Dark', hint: 'Stadium night', swatch: ['#0A0F1D', '#FF5500'] },
  { id: 'blue', label: 'Blue & White', hint: 'Clean white and royal blue', swatch: ['#FFFFFF', '#0D2B60'] },
];

const Swatch: React.FC<{ colors: [string, string] }> = ({ colors }) => (
  <span aria-hidden="true" className="relative inline-block w-6 h-6 border border-black/20 flex-shrink-0 overflow-hidden" style={{ background: colors[0] }}>
    <span className="absolute right-0 bottom-0 w-3 h-3" style={{ background: colors[1] }} />
  </span>
);

/** Desktop header control: all three themes always visible. */
export const ThemeInline: React.FC = () => {
  const { themeChoice, setThemeChoice } = useApp();
  return (
    <div role="radiogroup" aria-label="Theme" className="hidden lg:flex items-center border border-black/15 dark:border-white/20 bg-black/5 dark:bg-white/5 p-0.5 gap-0.5">
      {THEME_OPTIONS.map((o) => (
        <button
          key={o.id}
          role="radio"
          aria-checked={themeChoice === o.id}
          title={`${o.label} theme`}
          onClick={(e) => setThemeChoice(o.id, e)}
          className={`flex items-center gap-1.5 px-2 py-1.5 text-xs font-bold transition ${
            themeChoice === o.id ? 'bg-accent text-[#011238]' : 'text-[var(--kreeda-text-secondary)] hover:bg-black/5 dark:hover:bg-white/10'
          }`}
        >
          <Swatch colors={o.swatch} />
          <span className="hidden xl:inline whitespace-nowrap">{o.label}</span>
        </button>
      ))}
    </div>
  );
};

/** Header control below lg: a palette button with a three-option menu. */
export const ThemeSwitcher: React.FC = () => {
  const { themeChoice, setThemeChoice } = useApp();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDown = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey); };
  }, []);

  return (
    <div ref={ref} className="relative lg:hidden">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Choose theme"
        title="Theme"
        className="inline-flex p-2.5 rounded-none bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 text-[var(--kreeda-text-primary)] border border-black/10 dark:border-white/15 transition btn-tactile"
      >
        <Palette className="w-4 h-4 text-accent-ink" />
      </button>
      {open && (
        <div role="menu" className="absolute right-0 top-full mt-3 w-64 z-50 bg-[var(--kreeda-surface)] border border-[var(--kreeda-border-subtle)] border-t-4 border-t-accent shadow-2xl py-1.5">
          {THEME_OPTIONS.map((o) => (
            <button
              key={o.id}
              role="menuitemradio"
              aria-checked={themeChoice === o.id}
              onClick={(e) => { setThemeChoice(o.id, e); setOpen(false); }}
              className={`w-full flex items-center gap-3 px-4 py-2.5 text-left hover:bg-accent/10 transition-colors ${themeChoice === o.id ? 'bg-accent/10' : ''}`}
            >
              <Swatch colors={o.swatch} />
              <span className="flex-1 min-w-0">
                <span className="block text-sm font-bold text-[var(--kreeda-text-primary)]">{o.label}</span>
                <span className="block text-xs text-[var(--kreeda-text-muted)]">{o.hint}</span>
              </span>
              {themeChoice === o.id && <Check className="w-4 h-4 text-accent-ink flex-shrink-0" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

/** Mobile drawer: all three themes visible at once. */
export const ThemeSegmented: React.FC = () => {
  const { themeChoice, setThemeChoice } = useApp();
  return (
    <div role="radiogroup" aria-label="Theme" className="grid grid-cols-3 gap-2">
      {THEME_OPTIONS.map((o) => (
        <button
          key={o.id}
          role="radio"
          aria-checked={themeChoice === o.id}
          onClick={(e) => setThemeChoice(o.id, e)}
          className={`flex flex-col items-center gap-1.5 py-2.5 px-1 border text-[11px] font-bold leading-tight text-center rounded-lg transition ${
            themeChoice === o.id ? 'border-accent bg-accent/15 text-accent-ink' : 'border-white/25 text-white'
          }`}
        >
          <Swatch colors={o.swatch} />
          {o.label}
        </button>
      ))}
    </div>
  );
};
