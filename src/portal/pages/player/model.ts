export type Pathway = 'influencer' | 'civilian';
export interface PlayerDoc { id: string; kind: string; filename: string; size: number; mime: string; uploadedAt: string }
export interface PlayerView {
  id: string; pathway: Pathway; status: string; profile: Record<string, any>; documents: PlayerDoc[];
  history: { to: string; reason?: string; at: string }[]; submittedAt?: string; updatedAt?: string;
}

export const PLAYING_ROLES = [
  { value: 'batter', label: 'Batter' }, { value: 'bowler', label: 'Bowler' },
  { value: 'all-rounder', label: 'All-rounder' }, { value: 'wicketkeeper', label: 'Wicketkeeper' },
];
export const STATES = ['Telangana', 'Andhra Pradesh'];

export const DOC_KINDS: Record<string, { label: string; help: string }> = {
  followerProof: { label: 'Follower or subscriber proof', help: 'A screenshot that shows your follower or subscriber count and your profile name.' },
  idProof: { label: 'Government photo ID', help: 'Aadhaar, passport, driving licence or voter ID. Only the ICL T10 player team can open it.' },
  photo: { label: 'Player photo', help: 'A clear photo of your face.' },
};
export const requiredDoc = (p: Pathway) => (p === 'influencer' ? 'followerProof' : 'idProof');

/** Fields the server accepts for each pathway (it rejects anything else). */
export const FIELDS: Record<Pathway, string[]> = {
  influencer: ['fullName', 'dob', 'email', 'phone', 'state', 'district', 'playingRole', 'battingStyle', 'bowlingStyle', 'experience', 'platform', 'profileUrl', 'followers'],
  civilian: ['fullName', 'dob', 'email', 'phone', 'state', 'district', 'playingRole', 'battingStyle', 'bowlingStyle', 'experience', 'videoLinks'],
};

const isUrl = (v: string) => { try { return /^https?:$/.test(new URL(v).protocol); } catch { return false; } };
const phoneOk = (v: string) => /^[6-9]\d{9}$/.test(v.replace(/[\s\-]/g, '').replace(/^(\+91|91|0)(?=\d{10}$)/, ''));

export function validateStep(step: 'about' | 'cricket', p: Record<string, any>, pathway: Pathway): Record<string, string> {
  const e: Record<string, string> = {};
  const s = (k: string) => String(p[k] ?? '').trim();
  if (step === 'about') {
    if (s('fullName').length < 2) e.fullName = 'Enter your full name.';
    if (!s('dob')) e.dob = 'Enter your date of birth.';
    else if (Number.isNaN(Date.parse(s('dob'))) || new Date(s('dob')) >= new Date()) e.dob = 'Enter a valid date of birth in the past.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s('email'))) e.email = 'Enter a valid email address.';
    if (!phoneOk(s('phone'))) e.phone = 'Enter a valid 10-digit mobile number.';
    if (!s('state')) e.state = 'Choose your state.';
    if (!s('district')) e.district = 'Enter your district.';
  } else {
    if (!s('playingRole')) e.playingRole = 'Choose your main role.';
    if (!s('battingStyle')) e.battingStyle = 'Choose your batting hand.';
    if (pathway === 'influencer') {
      if (!s('platform')) e.platform = 'Choose your main platform.';
      if (!isUrl(s('profileUrl'))) e.profileUrl = 'Paste the full link to your profile, starting with https://';
      const f = Number(p.followers);
      if (p.followers === '' || p.followers === undefined || !Number.isInteger(f) || f < 0) e.followers = 'Enter your follower or subscriber count as a whole number.';
    } else {
      (p.videoLinks ?? []).forEach((v: string, i: number) => { if (v.trim() && !isUrl(v.trim())) e[`videoLinks.${i}`] = 'Paste a full link starting with https://'; });
    }
  }
  return e;
}

/** Builds the payload the server expects: only known fields, no empty strings, numbers as numbers. */
export function cleanProfile(p: Record<string, any>, pathway: Pathway) {
  const out: Record<string, any> = {};
  for (const k of FIELDS[pathway]) {
    let v = p[k];
    if (k === 'videoLinks') { v = (v ?? []).map((x: string) => x.trim()).filter(Boolean); if (!v.length) continue; }
    else if (k === 'followers') { if (v === '' || v === undefined || v === null) continue; v = Number(v); }
    else { v = typeof v === 'string' ? v.trim() : v; if (v === '' || v === undefined || v === null) continue; }
    out[k] = v;
  }
  return out;
}

export const fmtSize = (b: number) => (b > 1048576 ? `${(b / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);

/** Where a returning player should land: the first step that still needs work. */
export function resumeStep(v: Pick<PlayerView, 'pathway' | 'profile' | 'documents' | 'status'>): number {
  if (v.status === 'DOCUMENT_QUERY') return 3;
  if (Object.keys(validateStep('about', v.profile, v.pathway)).length) return 1;
  if (Object.keys(validateStep('cricket', v.profile, v.pathway)).length) return 2;
  if (!v.documents.some((d) => d.kind === requiredDoc(v.pathway))) return 3;
  return 4;
}

export const PLATFORM_LABEL: Record<string, string> = { youtube: 'YouTube', instagram: 'Instagram' };
