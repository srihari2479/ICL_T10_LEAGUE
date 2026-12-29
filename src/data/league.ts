// Shared league data for the Videos, Matches, Teams, Stats and Auction pages.
// Everything here is provisional until the franchises are confirmed and the fixtures are published.

export interface Team {
  id: string; name: string; short: string; region: string; home: 'Hyderabad' | 'Amaravati';
  group: 'A' | 'B'; c1: string; c2: string;
}

export const TEAMS: Team[] = [
  { id: 'deccan-capitals', name: 'Deccan Capitals', short: 'DEC', region: 'Hyderabad', home: 'Hyderabad', group: 'A', c1: '#0d2b60', c2: '#2f6bff' },
  { id: 'warangal-panthers', name: 'Warangal Panthers', short: 'WAR', region: 'Warangal', home: 'Hyderabad', group: 'A', c1: '#3b0d5c', c2: '#a24dff' },
  { id: 'nizamabad-lions', name: 'Nizamabad Lions', short: 'NIZ', region: 'Nizamabad', home: 'Hyderabad', group: 'A', c1: '#7a3b00', c2: '#ffa21f' },
  { id: 'mahabubnagar-royals', name: 'Mahabubnagar Royals', short: 'MAH', region: 'Mahabubnagar', home: 'Hyderabad', group: 'A', c1: '#8a0f4a', c2: '#ff4d94' },
  { id: 'vizag-strikers', name: 'Vizag Strikers', short: 'VIZ', region: 'Visakhapatnam', home: 'Amaravati', group: 'B', c1: '#006d77', c2: '#2ee6d1' },
  { id: 'amarawathi-titans', name: 'Amarawathi Titans', short: 'AMT', region: 'Amaravati', home: 'Amaravati', group: 'B', c1: '#8a1c0a', c2: '#ff5500' },
  { id: 'rayalaseema-rangers', name: 'Rayalaseema Rangers', short: 'RAY', region: 'Rayalaseema', home: 'Amaravati', group: 'B', c1: '#1f5d1f', c2: '#6fe36f' },
  { id: 'godavari-kings', name: 'Godavari Kings', short: 'GOD', region: 'Godavari', home: 'Amaravati', group: 'B', c1: '#6b5200', c2: '#ffd23f' },
];
export const teamById = (id: string) => TEAMS.find((t) => t.id === id)!;

export interface Fixture {
  no: number; stage: string; date: string; time: string; venue: string; a: string; b: string;
}

const groupPairs = [[0, 1], [2, 3], [0, 2], [1, 3], [0, 3], [1, 2]];
const A = TEAMS.filter((t) => t.group === 'A');
const B = TEAMS.filter((t) => t.group === 'B');
const days = ['2027-03-15', '2027-03-16', '2027-03-17', '2027-03-18', '2027-03-19', '2027-03-20'];

function build(): Fixture[] {
  const out: Fixture[] = [];
  let no = 1;
  groupPairs.forEach(([x, y], i) => {
    const a = A[x], b = A[y], c = B[x], d = B[y];
    out.push({ no: no++, stage: 'Group A', date: days[i], time: '15:30', venue: 'Hyderabad', a: a.id, b: b.id });
    out.push({ no: no++, stage: 'Group B', date: days[i], time: '19:30', venue: 'Amaravati', a: c.id, b: d.id });
  });
  out.push({ no: no++, stage: 'Semi-final 1', date: '2027-03-23', time: '19:30', venue: 'Hyderabad', a: 'tbd-a1', b: 'tbd-b2' });
  out.push({ no: no++, stage: 'Semi-final 2', date: '2027-03-24', time: '19:30', venue: 'Amaravati', a: 'tbd-b1', b: 'tbd-a2' });
  out.push({ no: no++, stage: 'Final', date: '2027-03-25', time: '19:30', venue: 'Hyderabad', a: 'tbd-sf1', b: 'tbd-sf2' });
  return out;
}
export const FIXTURES = build();

export const TBD_LABEL: Record<string, string> = {
  'tbd-a1': 'Group A winner', 'tbd-a2': 'Group A runner-up', 'tbd-b1': 'Group B winner', 'tbd-b2': 'Group B runner-up',
  'tbd-sf1': 'Winner SF 1', 'tbd-sf2': 'Winner SF 2',
};

export const fmtDate = (iso: string, opts: Intl.DateTimeFormatOptions = { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }) =>
  new Date(iso + 'T00:00:00').toLocaleDateString('en-IN', opts);
export const fmtTime = (t: string) => {
  const [h, m] = t.split(':').map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'} IST`;
};

export const SEASON_START = '2027-03-15';
export const AUCTION_START = '2027-03-05';
export const AUCTION_END = '2027-03-05';
/** Flip a flag to true when real data for that section is ready to publish. */
export const LIVE = { matches: false, videos: false, stats: false, auction: false };
export const WALLET = 600000;
export const SQUAD_SIZE = 16;
export const daysTo = (iso: string) => Math.ceil((new Date(iso + 'T00:00:00').getTime() - Date.now()) / 86400000);

export interface Video { id: string; title: string; cat: string; team?: string; img: string; len: string; date: string }
export const VIDEO_CATS = ['Season Preview', 'Auction', 'Player Spotlight', 'Franchise Stories', 'Venues'];
export const VIDEOS: Video[] = [
  { id: 'v1', title: 'ICL T10 Season 1: the story so far', cat: 'Season Preview', img: '/images/banners/hero.webp', len: '2:14', date: '2026-12-10' },
  { id: 'v2', title: 'How the player auction works: ₹6 lakh wallets, 16-player squads', cat: 'Auction', img: '/images/franchises/auction-wallet-image-expand.webp', len: '3:05', date: '2026-12-12' },
  { id: 'v3', title: 'Meet the creators taking the field', cat: 'Player Spotlight', img: '/images/banners/players-hero-icl.webp', len: '1:48', date: '2026-12-14' },
  { id: 'v4', title: 'Inside a franchise: kits, branding and squad building', cat: 'Franchise Stories', team: 'deccan-capitals', img: '/images/franchises/team-setup-image-expanded.webp', len: '2:37', date: '2026-12-16' },
  { id: 'v5', title: 'Hyderabad: where the league begins', cat: 'Venues', img: '/images/banners/hyderabad.webp', len: '1:56', date: '2026-12-18' },
  { id: 'v6', title: 'Amaravati: a new home for Telugu cricket', cat: 'Venues', img: '/images/banners/amaravati.webp', len: '1:52', date: '2026-12-19' },
  { id: 'v7', title: 'The trophy and the ₹1 crore prize pool', cat: 'Season Preview', img: '/images/banners/hero-trophy.webp', len: '1:21', date: '2026-12-20' },
  { id: 'v8', title: 'Batters to watch in Season 1', cat: 'Player Spotlight', img: '/images/banners/batsman-bg-image.webp', len: '2:02', date: '2026-12-21' },
  { id: 'v9', title: 'Bowlers who will define the powerplay', cat: 'Player Spotlight', img: '/images/banners/bowler-bg-image.webp', len: '2:09', date: '2026-12-22' },
];
export const catLabel = (c: string) => c;

// ---------- Preview data (invented, for demos only; replaced by live data later) ----------
const FIRST = ['Karthik','Sai','Pranav','Harsha','Nikhil','Vamsi','Charan','Teja','Rohit','Manoj','Varun','Dheeraj','Akhil','Sandeep','Bharath','Kiran','Lokesh','Mahesh','Naveen','Ravi','Srikar','Tarun','Uday','Vikas'];
const LAST = ['Varma','Kumar','Reddy','Naidu','Chowdary','Rao','Goud','Yadav','Prasad','Raju'];
export interface Pl { id: number; name: string; team: string; role: 'Batter' | 'Bowler' | 'All-rounder' | 'Keeper'; mts: number; runs: number; balls: number; wkts: number; fours: number; sixes: number; overs: number; conc: number; catches: number; price: number }
const seed = (n: number) => { const x = Math.sin(n * 9301 + 49297) * 233280; return x - Math.floor(x); };
const ROLES: Pl['role'][] = ['Batter', 'Bowler', 'All-rounder', 'Keeper', 'Batter'];
export const PLAYERS: Pl[] = Array.from({ length: 40 }, (_, i) => {
  const r = (k: number) => seed(i * 7 + k);
  const role = ROLES[i % 5];
  const bat = role === 'Bowler' ? 0.3 : 1;
  const mts = 3 + Math.floor(r(1) * 3);
  const runs = Math.round((40 + r(2) * 150) * bat);
  const balls = Math.max(12, Math.round(runs / (1.2 + r(3) * 1.2)));
  const bowl = role === 'Batter' || role === 'Keeper' ? 0.15 : 1;
  const overs = Math.round(mts * 2 * bowl * 10) / 10;
  return {
    id: i, name: `${FIRST[i % FIRST.length]} ${LAST[(i * 3) % LAST.length]}`, team: TEAMS[i % 8].id, role, mts, runs, balls,
    wkts: Math.round(r(4) * 7 * bowl), fours: Math.round(runs / 9), sixes: Math.round(runs / 14),
    overs, conc: Math.round(overs * (8 + r(5) * 5)), catches: Math.round(r(6) * 4), price: Math.round((12 + r(7) * 83) / 1) * 1000,
  };
});

export const STAT_VIEWS: Record<string, { cols: string[]; key: (p: Pl) => number; row: (p: Pl) => (string | number)[]; asc?: boolean; min?: (p: Pl) => boolean }> = {
  runs: { cols: ['Mts', 'SR', 'Avg', 'Runs'], key: (p) => p.runs, row: (p) => [p.mts, sr(p), (p.runs / p.mts).toFixed(2), p.runs] },
  hs: { cols: ['Opp', 'Balls', 'SR', 'Score'], key: (p) => Math.round(p.runs / 2.2), row: (p) => [teamById(TEAMS[(p.id + 3) % 8].id).short, Math.round(p.balls / 2.2), sr(p), Math.round(p.runs / 2.2)] },
  sr: { cols: ['Mts', 'Runs', 'Balls', 'SR'], key: (p) => +sr(p), row: (p) => [p.mts, p.runs, p.balls, sr(p)], min: (p) => p.balls >= 30 },
  sixes: { cols: ['Mts', 'Runs', 'Fours', 'Sixes'], key: (p) => p.sixes, row: (p) => [p.mts, p.runs, p.fours, p.sixes] },
  fours: { cols: ['Mts', 'Runs', 'Sixes', 'Fours'], key: (p) => p.fours, row: (p) => [p.mts, p.runs, p.sixes, p.fours] },
  wkts: { cols: ['Mts', 'Econ', 'Avg', 'Wkts'], key: (p) => p.wkts, row: (p) => [p.mts, econ(p), p.wkts ? (p.conc / p.wkts).toFixed(2) : '–', p.wkts], min: (p) => p.overs > 0 },
  econ: { cols: ['Mts', 'Overs', 'Wkts', 'Econ'], key: (p) => +econ(p), asc: true, min: (p) => p.overs >= 4, row: (p) => [p.mts, p.overs, p.wkts, econ(p)] },
  bbi: { cols: ['Opp', 'Overs', 'Econ', 'BBI'], key: (p) => Math.min(p.wkts, 4) * 100 - p.conc / 4, min: (p) => p.wkts > 0, row: (p) => [TEAMS[(p.id + 2) % 8].short, 2, econ(p), `${Math.min(p.wkts, 4)}/${Math.max(8, Math.round(p.conc / 3))}`] },
  dots: { cols: ['Mts', 'Overs', 'Econ', 'Dots'], key: (p) => Math.round(p.overs * 2.4), min: (p) => p.overs > 0, row: (p) => [p.mts, p.overs, econ(p), Math.round(p.overs * 2.4)] },
  catches: { cols: ['Mts', 'Dismissals', 'Stumpings', 'Catches'], key: (p) => p.catches, row: (p) => [p.mts, p.catches + (p.role === 'Keeper' ? 2 : 0), p.role === 'Keeper' ? 2 : 0, p.catches] },
  mvp: { cols: ['Mts', 'Bat pts', 'Bowl pts', 'Points'], key: (p) => p.runs + p.wkts * 25, row: (p) => [p.mts, p.runs, p.wkts * 25, p.runs + p.wkts * 25] },
};
function sr(p: Pl) { return (p.runs * 100 / p.balls).toFixed(2); }
function econ(p: Pl) { return p.overs ? (p.conc / p.overs).toFixed(2) : '–'; }
export const leaderboard = (id: string, team = '') => {
  const v = STAT_VIEWS[id];
  return PLAYERS.filter((p) => (!team || p.team === team) && (!v.min || v.min(p))).sort((a, b) => (v.asc ? v.key(a) - v.key(b) : v.key(b) - v.key(a))).slice(0, 10).map((p) => ({ p, cells: v.row(p) }));
};

// Preview results for the first six group matches of each group
export interface Result { no: number; a: string; b: string; sa: string; sb: string; text: string }
export const RESULTS: Result[] = FIXTURES.filter((f) => f.no <= 12).map((f) => {
  const r = (k: number) => seed(f.no * 13 + k);
  const ra = 78 + Math.floor(r(1) * 44), rb = 70 + Math.floor(r(2) * 46);
  const wa = Math.floor(r(3) * 8), wb = Math.floor(r(4) * 8);
  const aWins = ra > rb;
  const win = teamById(aWins ? f.a : f.b).name;
  return { no: f.no, a: f.a, b: f.b, sa: `${ra}/${wa}`, sb: `${rb}/${wb}`, text: aWins ? `${win} won by ${ra - rb} runs` : `${win} won by ${10 - wb} wickets` };
});

export const SOLD = [...PLAYERS].sort((a, b) => b.price - a.price);
export const UNSOLD = Array.from({ length: 6 }, (_, i) => ({ name: `${FIRST[(i * 5 + 2) % FIRST.length]} ${LAST[(i * 7 + 1) % LAST.length]}`, role: ROLES[i % 5], base: 10000 }));
export const purse = (teamId: string) => {
  const mine = PLAYERS.filter((p) => p.team === teamId);
  const spent = mine.reduce((s, p) => s + p.price, 0);
  return { n: mine.length, spent, left: 600000 - spent };
};
export const inr = (n: number) => '₹' + n.toLocaleString('en-IN');
