import type { Pathway } from './model';

const CIVILIAN = [
  { key: 'DRAFT', label: 'Started' }, { key: 'SUBMITTED', label: 'Submitted' }, { key: 'VERIFIED', label: 'Verified' },
  { key: 'TRIAL_INVITED', label: 'Trial' }, { key: 'SHORTLISTED', label: 'Shortlisted' }, { key: 'ELIGIBLE', label: 'In the pool' },
];
const INFLUENCER = [CIVILIAN[0], CIVILIAN[1], CIVILIAN[2], CIVILIAN[5]];

const COPY: Record<string, { title: string; text: string }> = {
  NONE: { title: 'Start your player application', text: 'It takes about ten minutes. You can save your progress and come back any time.' },
  DRAFT: { title: 'Finish your application', text: 'Your answers are saved. Pick up where you left off, then submit for review.' },
  SUBMITTED: { title: 'We are reviewing your application', text: 'The player team is checking your details and documents. Any update will show up on this page.' },
  DOCUMENT_QUERY: { title: 'We need something from you', text: 'Fix what the team asked for below, then send your application again.' },
  REJECTED: { title: 'Your application was not accepted', text: 'The reason is below. If you think this is a mistake, contact the ICL T10 team through the website.' },
  VERIFIED_CIVILIAN: { title: 'You are verified', text: 'Next is the trial. Trial dates and venues will appear here once they are fixed.' },
  VERIFIED_INFLUENCER: { title: 'You are verified', text: 'Your profile is being added to the player pool.' },
  TRIAL_INVITED: { title: 'You are invited to a trial', text: 'The team will share the venue and time with you. Keep an eye on this page and your phone.' },
  SHORTLISTED: { title: 'You are shortlisted', text: 'You passed the trial. The team is adding you to the player pool.' },
  NOT_SELECTED: { title: 'Not selected this time', text: 'Thank you for coming to the trial. Keep playing, and watch for future seasons.' },
  ELIGIBLE: { title: 'You are in the player pool', text: 'Franchises will pick their squads at the auction from 25 to 30 January 2027. We will update this page with the result.' },
};

export function trackerState(status: string | undefined, pathway: Pathway | undefined) {
  const stages = pathway === 'influencer' ? INFLUENCER : CIVILIAN;
  const s = status ?? 'NONE';
  let key = s;
  let stop = false;
  if (s === 'DOCUMENT_QUERY') { key = 'SUBMITTED'; stop = true; }
  if (s === 'REJECTED') { key = 'SUBMITTED'; stop = true; }
  if (s === 'NOT_SELECTED') { key = 'SHORTLISTED'; stop = true; }
  if (s === 'NONE') key = 'DRAFT';
  const idx = Math.max(0, stages.findIndex((x) => x.key === key));
  const copy = COPY[s === 'VERIFIED' ? `VERIFIED_${(pathway ?? 'civilian').toUpperCase()}` : s] ?? COPY.NONE;
  return { stages, idx, stop, copy, final: s === 'ELIGIBLE' };
}

const Check = () => <i className="bi bi-check-lg" aria-hidden="true" />;

export default function Tracker({ status, pathway }: { status?: string; pathway?: Pathway }) {
  const { stages, idx, stop, copy, final } = trackerState(status, pathway);
  return (
    <section className={`pt-over ${stop ? 'pt-over--stop' : ''}`} aria-labelledby="trk-title">
      <ol className="pt-over__row" style={{ gridTemplateColumns: `repeat(${stages.length}, 1fr)`, listStyle: 'none', margin: 0, padding: 0 }}>
        {stages.map((st, i) => {
          const done = final ? true : i < idx;
          const now = !final && i === idx;
          return (
            <li key={st.key} className={`pt-ball ${done ? 'is-done' : ''} ${now ? 'is-now' : ''}`} aria-current={now ? 'step' : undefined}>
              <span className="pt-ball__dot">{done ? <Check /> : now && stop ? <i className="bi bi-exclamation-lg" aria-hidden="true" /> : now ? <i className="bi bi-circle-fill" style={{ fontSize: 10 }} aria-hidden="true" /> : null}</span>
              <span>{st.label}<span className="visually-hidden">{done ? ' (done)' : now ? ' (current)' : ''}</span></span>
            </li>
          );
        })}
      </ol>
      <div className="pt-over__msg"><h2 id="trk-title">{copy.title}</h2><p>{copy.text}</p></div>
    </section>
  );
}
