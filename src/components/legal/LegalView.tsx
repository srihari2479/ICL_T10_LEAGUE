import React from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { contentApi } from '../../api';
import type { PolicyKey } from '../../api';
import { useResource } from '../../hooks/useResource';

const I = '/assets/icl/icons/';

interface LegalDoc {
  title: string;
  icon: string;
  summary: string;
  sections: { h: string; p: string }[];
}

export const LEGAL_DOCS: Record<string, LegalDoc> = {
  privacy: {
    title: 'Privacy Policy',
    icon: I + 'privacy-icon.png',
    summary: 'How ICL T10 collects, uses and protects the information you share on this platform.',
    sections: [
      { h: 'Information we collect', p: 'Registration details, contact information, district of residence and ticket orders you submit through official ICL T10 forms.' },
      { h: 'How it is used', p: 'To run trials, assign franchise catchments, issue tickets and send tournament updates. We do not sell personal data.' },
      { h: 'Your choices', p: 'You can request correction or deletion of your submitted details through the Helpdesk at any time.' },
    ],
  },
  cookies: {
    title: 'Cookie Policy',
    icon: I + 'cookie-icon.png',
    summary: 'The small browser records this website keeps to remember your preferences.',
    sections: [
      { h: 'What we store', p: 'Your theme choice, draft registration progress and ticket cart are kept locally in your browser.' },
      { h: 'Third parties', p: 'Live scores open in the Kreeda App. This website does not run advertising trackers.' },
      { h: 'Managing storage', p: 'Clearing site data in your browser removes everything stored by this website.' },
    ],
  },
  disclaimer: {
    title: 'Disclaimer',
    icon: I + 'disclaimer-icon.png',
    summary: 'Important notes about the information shown on this website.',
    sections: [
      { h: 'Season 1 information', p: 'Schedules, venues, prize amounts and franchise details are subject to change by the league governing council.' },
      { h: 'Live scoring', p: 'Official scores, standings and statistics are those published in the Kreeda App.' },
    ],
  },
  refunds: {
    title: 'Refund & Cancellation Policy',
    icon: I + 'notice-pin.png',
    summary: 'When ticket and registration payments can be cancelled or refunded.',
    sections: [
      { h: 'Tickets', p: 'Tickets can be cancelled before the posted cut-off for each fixture. Refunds return to the original payment method.' },
      { h: 'Abandoned matches', p: 'If a match is abandoned without a ball bowled, ticket holders receive a full refund.' },
      { h: 'Registration fees', p: 'Player registration fees are non-refundable once your application has been verified.' },
    ],
  },
};

/** Website slug -> backend policy key. Cookie policy and disclaimer have no backend policy. */
const POLICY_KEY: Record<string, PolicyKey> = { privacy: 'privacy', refunds: 'refund' };

export const LegalView: React.FC = () => {
  const { slug = '' } = useParams();
  const base = LEGAL_DOCS[slug];
  const policyKey = POLICY_KEY[slug];
  // Published policy text from the backend wins; the bundled copy is the fallback (404 until an admin publishes one).
  const policy = useResource(policyKey ? `policy:${policyKey}` : null, () =>
    contentApi.policy(policyKey).catch(() => null)
  ).data;
  if (!base) return <Navigate to="/" replace />;
  const doc: LegalDoc = policy?.body
    ? {
        ...base,
        title: policy.title || base.title,
        sections: policy.body
          .split(/\n{2,}/)
          .map((t) => t.trim())
          .filter(Boolean)
          .map((p) => {
            const [first, ...rest] = p.split('\n');
            return rest.length ? { h: first, p: rest.join(' ') } : { h: '', p: first };
          }),
      }
    : base;

  return (
    <div className="w-full">
      <div
        className="arena grid-fx keep-dark relative overflow-hidden bg-[#0A0F1D] text-white"
        style={{ backgroundImage: "url('/assets/icl/legal/refund-banner.webp')", backgroundSize: 'cover', backgroundPosition: 'center' }}
      >
        <div className="absolute inset-0 bg-[#0A0F1D]/80" />
        <div className="relative px-4 sm:px-8 lg:px-12 xl:px-16 py-10 sm:py-14 flex items-center gap-5">
          <img src={doc.icon} alt="" className="w-16 h-16 sm:w-20 sm:h-20 object-contain shrink-0" />
          <div>
            <span className="block h-1 w-14 bg-accent mb-3" aria-hidden="true" />
            <h1 className="font-bebas text-5xl sm:text-6xl tracking-wide">{doc.title}</h1>
            <p className="text-sm text-slate-300 mt-1 max-w-xl">{doc.summary}</p>
          </div>
        </div>
      </div>

      <div className="px-4 sm:px-8 lg:px-12 xl:px-16 py-8 sm:py-12 max-w-4xl space-y-6">
        {doc.sections.map((s, i) => (
          <section key={`${i}-${s.h}`} className="border-l-4 border-accent pl-4">
            {s.h && <h2 className="font-bebas text-3xl sm:text-4xl lg:text-5xl leading-[1.05] tracking-wide text-[var(--kreeda-text-primary)]">{s.h}</h2>}
            <p className="text-sm text-[var(--kreeda-text-secondary)] leading-relaxed mt-1">{s.p}</p>
          </section>
        ))}
        <div className="flex flex-wrap gap-2 pt-4 border-t border-black/10 dark:border-white/10">
          {Object.entries(LEGAL_DOCS).filter(([k]) => k !== slug).map(([k, d]) => (
            <Link key={k} to={`/legal/${k}`} className="px-3 py-2 border border-black/10 dark:border-white/15 text-xs font-bold uppercase tracking-wider text-[var(--kreeda-text-secondary)] hover:text-accent-ink hover:border-accent transition">
              {d.title}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};
