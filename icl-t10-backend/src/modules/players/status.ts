export const PLAYER_STATUSES = ['DRAFT', 'SUBMITTED', 'DOCUMENT_QUERY', 'REJECTED', 'VERIFIED', 'TRIAL_INVITED', 'SHORTLISTED', 'NOT_SELECTED', 'ELIGIBLE'] as const;
export type PlayerStatus = (typeof PLAYER_STATUSES)[number];
export type Pathway = 'influencer' | 'civilian';

/** Statuses in which the player may still change their application. */
export const PLAYER_EDITABLE: PlayerStatus[] = ['DRAFT', 'DOCUMENT_QUERY'];

const NEXT: Record<PlayerStatus, PlayerStatus[]> = {
  DRAFT: ['SUBMITTED'],
  SUBMITTED: ['DOCUMENT_QUERY', 'REJECTED', 'VERIFIED'],
  DOCUMENT_QUERY: ['SUBMITTED'],
  REJECTED: [],
  VERIFIED: ['TRIAL_INVITED', 'ELIGIBLE'],
  TRIAL_INVITED: ['SHORTLISTED', 'NOT_SELECTED'],
  SHORTLISTED: ['ELIGIBLE'],
  NOT_SELECTED: [],
  ELIGIBLE: [],
};

export function canTransition(from: PlayerStatus, to: PlayerStatus, pathway?: Pathway): boolean {
  if (!NEXT[from].includes(to)) return false;
  if (from === 'VERIFIED' && pathway) {
    // Civilians go through a trial; influencers skip it.
    if (to === 'TRIAL_INVITED') return pathway === 'civilian';
    if (to === 'ELIGIBLE') return pathway === 'influencer';
  }
  return true;
}

/** Transitions only the player triggers (via submit); admins cannot set these. */
export const ADMIN_FORBIDDEN_TARGETS: PlayerStatus[] = ['DRAFT', 'SUBMITTED'];
