import { describe, it, expect } from 'vitest';
import { canTransition } from '../src/modules/players/status.js';

describe('canTransition', () => {
  const ok: [string, string, string?][] = [
    ['SUBMITTED', 'DOCUMENT_QUERY'], ['SUBMITTED', 'REJECTED'], ['SUBMITTED', 'VERIFIED'], ['DOCUMENT_QUERY', 'SUBMITTED'],
    ['VERIFIED', 'TRIAL_INVITED', 'civilian'], ['VERIFIED', 'ELIGIBLE', 'influencer'],
    ['TRIAL_INVITED', 'SHORTLISTED'], ['TRIAL_INVITED', 'NOT_SELECTED'], ['SHORTLISTED', 'ELIGIBLE'],
  ];
  const bad: [string, string, string?][] = [
    ['VERIFIED', 'TRIAL_INVITED', 'influencer'], ['VERIFIED', 'ELIGIBLE', 'civilian'], ['SUBMITTED', 'ELIGIBLE'],
    ['REJECTED', 'VERIFIED'], ['NOT_SELECTED', 'ELIGIBLE'], ['ELIGIBLE', 'SUBMITTED'], ['DRAFT', 'VERIFIED'], ['SHORTLISTED', 'NOT_SELECTED'],
  ];
  it.each(ok)('allows %s -> %s (%s)', (f, to, p) => expect(canTransition(f as any, to as any, p as any)).toBe(true));
  it.each(bad)('blocks %s -> %s (%s)', (f, to, p) => expect(canTransition(f as any, to as any, p as any)).toBe(false));
});
