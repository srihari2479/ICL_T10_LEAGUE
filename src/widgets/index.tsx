import { createContext, useContext, useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { CITIES, setFieldState, submitForm, validateForm, type Field } from '../behaviors/forms';

/* ------------------------------------------------------------------ */
/* Roving-tabindex tab keyboard handling shared by every tab widget    */
/* ------------------------------------------------------------------ */
function tabKeys(e: KeyboardEvent, i: number, n: number, go: (k: number) => void) {
  let t = i;
  if (e.key === 'ArrowRight') t = (i + 1) % n;
  else if (e.key === 'ArrowLeft') t = (i + n - 1) % n;
  else if (e.key === 'Home') t = 0;
  else if (e.key === 'End') t = n - 1;
  else return;
  e.preventDefault();
  go(t);
}

/* ------------------------------ Venues ------------------------------ */
function VenueTabs({ id, labels, children, className = '' }: { id: string; labels: string[]; children: ReactNode[]; className?: string }) {
  const [on, setOn] = useState(0);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const go = (k: number) => { setOn(k); refs.current[k]?.focus(); };
  return (
    <div className={className}>
      <div className="vn-tabs" role="tablist" aria-label={id === 'night-plan' ? 'Match night planning' : 'Venue FAQ categories'}>
        {labels.map((l, i) => (
          <button key={l} ref={(el) => { refs.current[i] = el; }} id={`${id}-tab-${i}`} role="tab" type="button"
            aria-selected={on === i} aria-controls={`${id}-panel-${i}`} tabIndex={on === i ? 0 : -1}
            onClick={() => setOn(i)} onKeyDown={(e) => tabKeys(e, i, labels.length, go)}>{l}</button>
        ))}
      </div>
      {children.map((c, i) => (
        <div key={i} className="vn-tab-panel" id={`${id}-panel-${i}`} role="tabpanel" aria-labelledby={`${id}-tab-${i}`} tabIndex={0} hidden={on !== i}>{c}</div>
      ))}
    </div>
  );
}

const GROUND: [string, string][] = [
  ['Family Stand', 'Seating set aside for parents and children, close to toilets and food counters, with stewards on hand throughout the match.'],
  ['Fan Zone', 'A lively area for supporters to gather, show their team colours and enjoy planned match-day activities.'],
  ['Sponsor Lounge', 'A dedicated hospitality area for league partners and invited guests, subject to the confirmed venue plan.'],
  ['Media Box', 'A working area for accredited media, commentary and match coverage, with access managed by the league.'],
  ['Team Dugouts', 'Pitch-side spaces reserved for players, coaches and team staff. Spectator access is restricted.'],
  ['Food Court', 'Refreshment counters and water points within the spectator area. Available outlets will be confirmed for each ground.'],
];
const NIGHT = [
  ['Buy tickets only through official ICL T10 channels', 'Check the fixture for gate opening times', 'Carry a photo ID for entry', 'Plan your ride home before the final over'],
  ['Follow the entry gate shown on your ticket', 'Ask a steward if you need assistance', 'Use the designated food and water points', 'Keep aisles clear and respect other supporters'],
  ['Follow steward instructions when leaving', 'Meet your group at your agreed meeting point', 'Use the marked pick-up and parking areas', 'Check your onward transport before setting off'],
];
const VENUE_FAQ: [string, string][][] = [
  [
    ['When do Season 1 tickets go on sale?', 'Ticket sales are announced on league channels ahead of the 25 February 2027 opener. Confirmed dates and gate details are published with each fixture.'],
    ['Where will tickets be sold?', 'Only through official ICL T10 channels announced on this site. Please avoid unverified resellers.'],
    ['Will there be family tickets?', 'Family pricing is planned for selected match days, with seating in the family stand. Details follow the confirmed ticket announcement.'],
  ],
  [
    ['Which ground should I travel to?', 'Grounds follow the fixture list, including Rajiv Gandhi International Cricket Stadium in Uppal and ACA International Cricket Ground in Mangalagiri. Check the ground and directions on your ticket before making travel plans.'],
    ['Will parking be available?', 'Parking arrangements depend on each ground. Access routes, parking notes and pick-up points will be shared with confirmed fixtures.'],
    ['Can I use public transport?', 'Both city guides cover local travel options. Check current services and operating hours for your match date, and plan your return journey.'],
  ],
  [
    ['What facilities are planned for families?', 'Family seating, steward assistance, water points and nearby food counters form part of the proposed venue layout. Final facilities depend on the selected ground.'],
    ['What should I bring?', 'Bring your ticket and a photo ID. Check the venue’s entry conditions and permitted-items list when tickets are released.'],
    ['Will food and drinks be available?', 'Food counters and water points are planned. Confirmed outlets, access and any restrictions will be shared with venue information.'],
  ],
];

export function VenueFaqs() {
  return (
    <VenueTabs id="venue-faq" labels={['Tickets', 'Getting There', 'At the Ground']} className="vn-faqs">
      {VENUE_FAQ.map((group, i) => (
        <div key={i} className="vn-faqs__cards">
          {group.map(([q, a]) => (<article key={q}><h3>{q}</h3><p>{a}</p></article>))}
        </div>
      ))}
    </VenueTabs>
  );
}

export function VenueGround() {
  const [on, setOn] = useState(0);
  const pt = (rx: number, ry: number, a: number) => `${300 + rx * Math.cos(a)},${200 + ry * Math.sin(a)}`;
  return (
    <div className="vn-ground">
      <svg viewBox="0 0 600 400" className="vn-ground__map" role="group" aria-label="Interactive proposed cricket ground layout">
        <ellipse cx="300" cy="200" rx="190" ry="107" fill="#2c7b4c" />
        <rect x="289" y="168" width="22" height="64" rx="2" fill="#ddca8d" />
        {GROUND.map(([name], i) => {
          const a0 = ((-90 + 60 * i + 2) * Math.PI) / 180;
          const a1 = ((-90 + (i + 1) * 60 - 2) * Math.PI) / 180;
          const d = `M${pt(285, 180, a0)} A285,180 0 0,1 ${pt(285, 180, a1)} L${pt(205, 120, a1)} A205,120 0 0,0 ${pt(205, 120, a0)} Z`;
          return (
            <path key={name} d={d} role="button" tabIndex={0} aria-label={name} aria-pressed={on === i}
              fill={on === i ? '#f28b00' : '#ebe6da'} onClick={() => setOn(i)}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setOn(i); } }} />
          );
        })}
      </svg>
      <div>
        <div className="vn-ground__buttons" role="group" aria-label="Choose a ground area">
          {GROUND.map(([name], i) => (<button key={name} type="button" aria-pressed={on === i} onClick={() => setOn(i)}>{name}</button>))}
        </div>
        <div className="vn-ground__description" aria-live="polite" aria-atomic="true">
          <h3>{GROUND[on][0]}</h3>
          <p>{GROUND[on][1]}</p>
        </div>
        <p className="vn-small">Illustrative layout. Facilities and access depend on the confirmed ground.</p>
      </div>
    </div>
  );
}

export function VenueNightPlan() {
  return (
    <div className="vn-phone">
      <div className="vn-phone__notch" aria-hidden="true" />
      <h3>Match Night</h3>
      <VenueTabs id="night-plan" labels={['Before You Go', 'At the Ground', 'After the Match']}>
        {NIGHT.map((items, i) => (<ul key={i}>{items.map((t) => (<li key={t}>{t}</li>))}</ul>))}
      </VenueTabs>
    </div>
  );
}

/* ----------------------------- Hyderabad ---------------------------- */
const HYD = [
  { title: 'Trial Day', date: 'December 2026 – January 2027 · Planned', text: 'Register once, get verified and attend your district trial in the Deccan Capitals hub. Show your batting, bowling and fielding skills to the selection panel. Confirmed dates and grounds are shared with registered players.' },
  { title: 'Player Auction', date: '25–30 January 2027 · Planned', text: 'Franchises build their 16-player squads and the eight teams take shape. Players picked by a franchise receive their next steps from the league.' },
  { title: 'Opening Match', date: '25 February 2027 · Scheduled', text: 'Season 1 opens in Hyderabad: Deccan Capitals against Vizag Strikers at Rajiv Gandhi International Cricket Stadium, Uppal, at 3:30 PM IST.' },
  { title: 'League Matches', date: 'Season 1 · Scheduled', text: 'Deccan Capitals play their home fixtures at the Uppal stadium, welcoming teams and supporters from across both states. Follow league channels for the confirmed schedule.' },
  { title: 'Playoffs and Final', date: 'Up to 7 March 2027 · Planned', text: 'The top four teams advance to the playoffs: first plays fourth and second plays third, then the final. Dates and venues are published with the fixtures.' },
];

export function HydTimeline() {
  const [on, setOn] = useState(0);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const go = (k: number) => { setOn(k); refs.current[k]?.focus(); };
  return (
    <div className="hyd-timeline">
      <div className="hyd-timeline__stops" role="tablist" aria-label="Season 1 stages" style={{ ['--hyd-progress' as string]: `${(on / (HYD.length - 1)) * 80}%` }}>
        {HYD.map((s, i) => (
          <button key={s.title} data-filled={i <= on} ref={(el) => { refs.current[i] = el; }} type="button" role="tab" id={`hyd-stop-${i}`}
            aria-selected={on === i} aria-controls={`hyd-panel-${i}`} tabIndex={on === i ? 0 : -1}
            onClick={() => setOn(i)} onKeyDown={(e) => tabKeys(e, i, HYD.length, go)}>
            <span className="hyd-timeline__dot" aria-hidden="true" />
            <span>{s.title}</span>
          </button>
        ))}
      </div>
      {HYD.map((s, i) => (
        <div key={s.title} id={`hyd-panel-${i}`} role="tabpanel" aria-labelledby={`hyd-stop-${i}`} tabIndex={0} hidden={on !== i} className="hyd-timeline__panel">
          <p className="hyd-timeline__date">{s.date}</p>
          <h3>{s.title}</h3>
          <p>{s.text}</p>
        </div>
      ))}
    </div>
  );
}

/* --------------------------- Media partners ------------------------- */
const RIGHTS = [
  { label: 'By Format', items: ['Live Matches', 'Highlights', 'Short Clips'], text: 'Discuss live coverage, edited highlights and short-form clips as separate rights packages.' },
  { label: 'By Language', items: ['Telugu', 'English', 'Other Languages'], text: 'Explore Telugu and English coverage, with other language opportunities subject to discussion and agreement.' },
  { label: 'By Territory', items: ['Telangana & Andhra Pradesh', 'India', 'International'], text: 'Discuss regional, national or international distribution. Territories and exclusivity are defined in the signed rights agreement.' },
];

export function MpRights() {
  const [on, setOn] = useState(0);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const go = (k: number) => { setOn(k); refs.current[k]?.focus(); };
  return (
    <div className="mp-rights">
      <div className="mp-rights__tabs" role="tablist" aria-label="Explore broadcast rights">
        {RIGHTS.map((r, i) => (
          <button key={r.label} type="button" id={`mp-rights-tab-${i}`} role="tab" aria-selected={on === i} aria-controls={`mp-rights-panel-${i}`}
            tabIndex={on === i ? 0 : -1} ref={(el) => { refs.current[i] = el; }} onClick={() => setOn(i)} onKeyDown={(e) => tabKeys(e, i, RIGHTS.length, go)}>{r.label}</button>
        ))}
      </div>
      {RIGHTS.map((r, i) => (
        <div key={r.label} role="tabpanel" id={`mp-rights-panel-${i}`} aria-labelledby={`mp-rights-tab-${i}`} hidden={on !== i} tabIndex={0} className="mp-rights__panel">
          <div className="mp-rights__blocks">{r.items.map((t) => (<div key={t}>{t}</div>))}</div>
          <p>{r.text}</p>
        </div>
      ))}
    </div>
  );
}

/* ------------------------- Team sponsorship ------------------------- */
const TeamCtx = createContext<{ city: string; setCity: (c: string) => void }>({ city: 'Deccan Capitals', setCity: () => {} });

export function TeamProvider({ children }: { children: ReactNode }) {
  const [city, setCity] = useState('Deccan Capitals');
  return <TeamCtx.Provider value={{ city, setCity }}>{children}</TeamCtx.Provider>;
}

function SponsorTeamLink({ children, className = 'tat-btn tat-btn--primary' }: { children: ReactNode; className?: string }) {
  const { city } = useContext(TeamCtx);
  return <a href="/partnerships" className={className} data-form="sponsor" data-interest="Team-Level Sponsorship" data-team={city}>{children}</a>;
}

export function PickTeam() {
  const { city, setCity } = useContext(TeamCtx);
  return (
    <>
      <div className="ts-pick">
        {Object.entries(CITIES).map(([state, list]) => (
          <div className="ts-pick__group" key={state}>
            <h3>{state}</h3>
            <div role="group" aria-label={`${state} teams`}>
              {list.map((c) => (
                <button key={c} type="button" aria-pressed={city === c} onClick={() => setCity(c)}>{c}</button>
              ))}
            </div>
          </div>
        ))}
        <div className="ts-pick__go">
          <span>Selected team<strong>{city}</strong></span>
          <SponsorTeamLink>Sponsor this team</SponsorTeamLink>
        </div>
      </div>
      <a className="ts-call" href="mailto:operations@iclt10cricket.com">Email operations@iclt10cricket.com →</a>
    </>
  );
}

export function TeamSelector() {
  const { city, setCity } = useContext(TeamCtx);
  const state = CITIES.Telangana.includes(city) ? 'Telangana' : 'Andhra Pradesh';
  const img = city.toLowerCase().replace(/ /g, '-');
  return (
    <div className="ts-selector">
      <div>
        {Object.entries(CITIES).map(([s, list]) => (
          <div className="ts-region" key={s}>
            <h3>{s}</h3>
            <div className="ts-city-buttons" role="group" aria-label={`${s} teams`}>
              {list.map((c) => (<button key={c} type="button" aria-pressed={city === c} onClick={() => setCity(c)}>{c}</button>))}
            </div>
          </div>
        ))}
      </div>
      <div className="ts-team-card">
        <img key={img} src={`/images/team-sponsorship/${img}.png`} width="360" height="380" loading="lazy"
          alt={`${city} illustrative sponsorship jersey`} />
        <div aria-live="polite" aria-atomic="true"><h3>{city}</h3><p>{state}</p></div>
        <SponsorTeamLink className="ts-team-link">Ask about this Team →</SponsorTeamLink>
        <small>Illustrative kit</small>
      </div>
    </div>
  );
}

const COMPARE = [
  ['Focused on one home region and its fans', 'Your name on one squad’s jersey, as agreed', 'Close ties with a franchise owner and players', 'Local activations around your home market'],
  ['Reach across Telangana and Andhra Pradesh', 'League-wide brand inventory, as agreed', 'A partnership managed with the league', 'Campaigns that connect with multiple regions'],
];
export function SponsorshipComparison() {
  const [league, setLeague] = useState(false);
  return (
    <div className="ts-comparison">
      <div className="ts-switch" role="group" aria-label="Compare sponsorship options">
        <button type="button" aria-pressed={!league} onClick={() => setLeague(false)}>Team Sponsorship</button>
        <button type="button" aria-pressed={league} onClick={() => setLeague(true)}>League Sponsorship</button>
      </div>
      <ul aria-live="polite" key={String(league)}>
        {COMPARE[+league].map((t) => (<li key={t}><span aria-hidden="true">✓</span>{t}</li>))}
      </ul>
      {league && <a className="am-text-link" href="/partnerships">Explore League Partnerships →</a>}
    </div>
  );
}

/* --------------------- Partnerships placement stage ------------------ */
const P = 'UCX3CW_'; // CSS-module prefix used by the Partnerships stylesheet
const PLACEMENTS = [
  { title: 'Boundary and LED Board Branding', text: 'Rotating LED boards and fixed boundary branding sit in shot for every delivery at both venues.', x: 65.74, y: 14.85 },
  { title: 'Digital and Social Content', text: 'Put your brand alongside highlights, player stories and league updates that fans watch and share.', x: 18.43, y: 31.86 },
  { title: 'Jersey Placement', text: 'Bring your brand onto the field through agreed team jersey placements, visible during play and in player content.', x: 65.09, y: 45.27 },
  { title: 'League Naming and Presentation', text: 'Connect your brand with league naming rights and presentation opportunities, as agreed in your sponsorship package.', x: 94.63, y: 47.9 },
  { title: 'Match-day Activations', text: 'Meet fans at the ground with brand experiences, product sampling and on-site activations.', x: 67.78, y: 71.74 },
  { title: 'Broadcast and Big Screen', text: 'Explore screen placements and broadcast integrations that put your brand alongside the match action.', x: 17.59, y: 58.32 },
];

export function PlacementStage() {
  const [on, setOn] = useState(0);
  const stadium = useRef<HTMLDivElement>(null);
  const reset = () => {
    stadium.current?.style.setProperty('--stadium-rotate-x', '0deg');
    stadium.current?.style.setProperty('--stadium-rotate-y', '0deg');
  };
  return (
    <div className={P + 'placementStage'}>
      <div className={P + 'floatingStadium'}
        onPointerMove={(e) => {
          if (e.pointerType !== 'mouse' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
          const r = e.currentTarget.getBoundingClientRect();
          const x = Math.max(-0.5, Math.min(0.5, (e.clientX - r.left) / r.width - 0.5));
          const y = Math.max(-0.5, Math.min(0.5, (e.clientY - r.top) / r.height - 0.5));
          stadium.current?.style.setProperty('--stadium-rotate-x', `${-(7 * y)}deg`);
          stadium.current?.style.setProperty('--stadium-rotate-y', `${9 * x}deg`);
        }}
        onPointerLeave={reset} onPointerCancel={reset}>
        <div ref={stadium} className={P + 'stadium'}>
          <img src="/images/partnerships/stadium-floating.png" width="1080" height="835" loading="lazy"
            alt="Illustrated cricket stadium showing screens, boundary boards, players and fan activation areas" />
          {PLACEMENTS.map((p, i) => (
            <button key={p.title} type="button" className={`${P}hotspot ${on === i ? P + 'activeHotspot' : ''}`}
              style={{ left: `${p.x}%`, top: `${p.y}%` }} aria-label={p.title} aria-pressed={on === i}
              aria-controls="placementDescription" onClick={() => setOn(i)}><span /></button>
          ))}
        </div>
      </div>
      <div className={P + 'placementChoices'} role="group" aria-label="Choose a brand placement">
        {PLACEMENTS.map((p, i) => (
          <button key={p.title} type="button" aria-pressed={on === i} aria-controls="placementDescription" onClick={() => setOn(i)}>{p.title}</button>
        ))}
      </div>
      <div id="placementDescription" className={P + 'placementDescription'} aria-live="polite" aria-atomic="true">
        <h3>{PLACEMENTS[on].title}</h3>
        <p>{PLACEMENTS[on].text}</p>
      </div>
    </div>
  );
}

/* ----------------------------- Cookie policy ------------------------- */
const COOKIE = 'icl_t10_consent';
function readConsent() {
  const row = document.cookie.split('; ').find((c) => c.startsWith(`${COOKIE}=`));
  if (row) {
    try {
      const v = JSON.parse(decodeURIComponent(row.split('=')[1] || ''));
      return { analytics: !!v.analytics, marketing: !!v.marketing };
    } catch { /* fall through */ }
  }
  return { analytics: false, marketing: false };
}

function CookieRow({ title, desc, label, checked, onChange, disabled }: { title: string; desc: string; label: string; checked: boolean; onChange?: (v: boolean) => void; disabled?: boolean }) {
  return (
    <div className="cookie-pref-row">
      <div><p className="cookie-pref-row__title">{title}</p><p className="cookie-pref-row__desc">{desc}</p></div>
      <label className="cookie-switch" aria-label={label}>
        <input type="checkbox" checked={checked} disabled={disabled} onChange={(e) => onChange?.(e.target.checked)} />
        <span className="cookie-switch__track" />
      </label>
    </div>
  );
}

export function CookiePrefs() {
  const [analytics, setAnalytics] = useState(false);
  const [marketing, setMarketing] = useState(false);
  const [saved, setSaved] = useState(false);
  useEffect(() => { const c = readConsent(); setAnalytics(c.analytics); setMarketing(c.marketing); }, []);
  const save = () => {
    const v = encodeURIComponent(JSON.stringify({ essential: true, analytics, marketing }));
    document.cookie = `${COOKIE}=${v}; path=/; max-age=31536000; SameSite=Lax`;
    setSaved(true);
  };
  return (
    <div className="cookie-prefs" aria-label="Cookie preference controls">
      <CookieRow title="Essential" desc="Keep the site secure, remember form progress and load pages correctly." label="Essential cookies always active" checked disabled />
      <CookieRow title="Analytics" desc="Count visits and see which pages help people, using anonymised data." label="Toggle analytics cookies" checked={analytics} onChange={(v) => { setAnalytics(v); setSaved(false); }} />
      <CookieRow title="Advertising & Marketing" desc="Measure the reach of league adverts and Season 1 campaign updates." label="Toggle marketing cookies" checked={marketing} onChange={(v) => { setMarketing(v); setSaved(false); }} />
      <div className="cookie-save-row">
        <button type="button" className="tat-btn tat-btn--primary cookie-save-row__btn" onClick={save}>Save My Choices <span aria-hidden="true">→</span></button>
        {saved && <p className="cookie-save-row__status" role="status" aria-live="polite">Preferences saved.</p>}
      </div>
    </div>
  );
}

/* ------------------------- Player registration ----------------------- */
// The reference design embeds a third-party payment form here. This build ships a local form built from the
// site's own field styles instead; connect `submitForm('register', …)` to your backend / payment flow.
const DISTRICTS: Record<string, string[]> = {
  Telangana: ['Hyderabad', 'Medchal-Malkajgiri', 'Rangareddy', 'Sangareddy', 'Vikarabad', 'Medak', 'Hanamkonda', 'Warangal', 'Jangaon', 'Mahabubabad', 'Mulugu', 'Jayashankar Bhupalpally', 'Khammam', 'Bhadradri Kothagudem', 'Nizamabad', 'Kamareddy', 'Nirmal', 'Adilabad', 'Komaram Bheem Asifabad', 'Mancherial', 'Jagtial', 'Mahabubnagar', 'Narayanpet', 'J. Gadwal', 'Wanaparthy', 'Nagarkurnool', 'Suryapet', 'Nalgonda', 'Yadadri Bhuvanagiri'],
  'Andhra Pradesh': ['Visakhapatnam', 'Anakapalli', 'ASR', 'Vizianagaram', 'Parvathipuram Manyam', 'Srikakulam', 'Guntur', 'Bapatla', 'Palnadu', 'NTR', 'Krishna', 'Eluru', 'W. Godavari', 'E. Godavari', 'Konaseema', 'YSR Kadapa', 'Annamayya', 'Kurnool', 'Nandyal', 'Sri Sathya Sai', 'Anantapuramu', 'Tirupati', 'Chittoor', 'Nellore', 'Prakasam'],
};
const PATHWAYS = ['Influencer (50K+ followers)', 'Icon (1M+ followers)', 'Civilian (age 18 to 24)'];
const ROLES = ['Batter', 'Bowler', 'All-rounder', 'Wicketkeeper'];

interface FieldProps { id: string; name: string; label: string; type?: string; optional?: boolean; wide?: boolean; attrs?: Record<string, string> }
function RegField(p: FieldProps) {
  return (
    <div className={`tat-field${p.wide ? ' tat-field--wide' : ''}`}>
      <label className="tat-field__label" htmlFor={p.id}>{p.label}{p.optional && <> <span className="tat-field__optional">(optional)</span></>}</label>
      <input className="tat-field__input" id={p.id} name={p.name} type={p.type || 'text'} required={!p.optional} {...p.attrs} />
      <p className="tat-field__error" id={`${p.id}-error`} hidden />
    </div>
  );
}

export function RegistrationForm() {
  const [done, setDone] = useState(false);
  const [state, setState] = useState('');
  const [sending, setSending] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  const onChange = (e: React.SyntheticEvent) => {
    const t = e.target as Field;
    if (t.name && t.closest('.is-invalid')) setFieldState(t, 'register', !t.checkValidity());
  };
  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const form = formRef.current!;
    if (!validateForm(form, 'register')) return;
    setSending(true);
    const data: Record<string, string> = {};
    new FormData(form).forEach((v, k) => { data[k] = String(v); });
    await submitForm('register', data);
    setSending(false);
    setDone(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="reg-shell">
      <aside className="reg-aside">
        <div className="reg-aside__inner">
          <p className="reg-aside__tag">Season 1 · 25 Feb to 7 Mar 2027</p>
          <h1 className="reg-aside__title">Your place in the league starts here</h1>
          <p className="reg-aside__lead">Register once. Verified players are told their district hub and trial dates as soon as they are fixed.</p>
          <ol className="reg-aside__steps">
            <li><i className="bi bi-pencil-square"></i><div><strong>Register</strong><small>Pick your pathway and role</small></div></li>
            <li><i className="bi bi-patch-check-fill"></i><div><strong>Get verified</strong><small>Identity, age and follower checks</small></div></li>
            <li><i className="bi bi-geo-alt-fill"></i><div><strong>District trials</strong><small>Show your cricket in your hub</small></div></li>
            <li><i className="bi bi-trophy-fill"></i><div><strong>Auction, 25 to 30 Jan</strong><small>Franchises pick their squads</small></div></li>
          </ol>
          <img className="reg-aside__trophy" src="/images/about/icl-trophy.webp" alt="" width="900" height="835" loading="lazy" />
        </div>
      </aside>
      <div className="reg-main">
      {done ? (
        <div className="tat-form-success" tabIndex={-1}>
          <svg className="tat-form-success__icon" viewBox="0 0 48 48" width="56" height="56" aria-hidden="true" focusable="false"><circle cx="24" cy="24" r="22" fill="#ff5500" /><path d="M14 24.5l7 7 13-14" fill="none" stroke="#011238" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" /></svg>
          <h2 className="tat-form-success__title">You are registered.</h2>
          <p className="tat-form-success__text">We will contact you about verification, your district hub and trial dates as soon as they are fixed.</p>
          <a className="tat-btn tat-btn--primary" href="/login?as=player&next=/portal">Continue your application</a>
          <p className="reg-success__alt"><a href="/players">Back to Players</a></p>
        </div>
      ) : (
        <>
          <h2 className="reg-main__title">Register as an ICL T10 player</h2>
          <p className="tat-modal__intro">Choose your pathway and register once. Verified players are told their district hub and trial dates as soon as they are fixed.</p>
          <p className="reg-main__portal">Want to upload documents and track your application online? <a href="/login?as=player&next=/portal">Apply in the player portal</a></p>
          <form ref={formRef} className="tat-form tat-form--register" data-form-name="register" noValidate onSubmit={onSubmit} onInput={onChange} onChange={onChange}>
            <div className="tat-form__grid">
              <RegField id="regName" name="Last Name" label="Full Name" wide attrs={{ autoComplete: 'name', maxLength: '80' }} />
              <RegField id="regDob" name="date_of_birth" label="Date of Birth" type="date" />
              <RegField id="regPhone" name="Phone" label="Phone Number" type="tel" attrs={{ autoComplete: 'tel', inputMode: 'tel', placeholder: '+91 98765 43210', maxLength: '30', pattern: '^(\\+91[\\s\\-]?)?[6-9][0-9]{4}[\\s\\-]?[0-9]{5}$' }} />
              <RegField id="regEmail" name="Email" label="Email" type="email" attrs={{ autoComplete: 'email', maxLength: '100' }} />
              <div className="tat-field tat-field--select">
                <label className="tat-field__label" htmlFor="regState">State</label>
                <select className="tat-field__input tat-field__select" id="regState" name="state" required value={state} onChange={(e) => setState(e.target.value)}>
                  <option value="" disabled>Select a state</option>
                  {Object.keys(DISTRICTS).map((s) => (<option key={s}>{s}</option>))}
                </select>
                <p className="tat-field__error" id="regState-error" hidden />
              </div>
              <div className="tat-field tat-field--select">
                <label className="tat-field__label" htmlFor="regDistrict">District</label>
                <select className="tat-field__input tat-field__select" id="regDistrict" name="LEADCF7" required defaultValue="" key={state}>
                  <option value="" disabled>Select a district</option>
                  {(DISTRICTS[state] || []).map((c) => (<option key={c}>{c}</option>))}
                </select>
                <p className="tat-field__error" id="regDistrict-error" hidden />
              </div>
            </div>
            <fieldset className="tat-pills">
              <legend className="tat-field__label">Player Pathway</legend>
              <div className="tat-pills__row">
                {PATHWAYS.map((r, i) => (
                  <span key={r} style={{ display: 'contents' }}>
                    <input className="tat-pill__input" type="radio" name="pathway" id={`regPath${i}`} value={r} required />
                    <label className="tat-pill" htmlFor={`regPath${i}`}>{r}</label>
                  </span>
                ))}
              </div>
              <p className="tat-field__error" id="regPath-error" hidden />
            </fieldset>
            <fieldset className="tat-pills">
              <legend className="tat-field__label">Playing Role</legend>
              <div className="tat-pills__row">
                {ROLES.map((r, i) => (
                  <span key={r} style={{ display: 'contents' }}>
                    <input className="tat-pill__input" type="radio" name="LEADCF3" id={`regRole${i}`} value={r} required />
                    <label className="tat-pill" htmlFor={`regRole${i}`}>{r}</label>
                  </span>
                ))}
              </div>
              <p className="tat-field__error" id="regRole-error" hidden />
            </fieldset>
            <div className="tat-form__grid">
              <RegField id="regStyle" name="LEADCF1" label="Batting & Bowling Style" wide attrs={{ maxLength: '120' }} />
            </div>
            <div className="tat-check">
              <input className="tat-check__input" id="regConsent" name="consent" type="checkbox" value="yes" required />
              <label className="tat-check__label" htmlFor="regConsent">I agree to the <a href="/terms-and-conditions" target="_blank" rel="noopener">terms and conditions</a> and the <a href="/privacy-policy" target="_blank" rel="noopener">privacy policy</a>.</label>
              <p className="tat-field__error tat-check__error" id="regConsent-error" hidden />
            </div>
            <div className="tat-form__actions">
              <button className="tat-btn tat-btn--primary tat-form__submit" type="submit" disabled={sending}>{sending ? 'Sending…' : 'Submit Registration'}</button>
              <p className="tat-form__note">See the <a href="/refund-and-cancellation-policy">refund policy</a>. Registering does not guarantee selection or a squad place.</p>
            </div>
          </form>
        </>
      )}
      </div>
    </div>
  );
}
