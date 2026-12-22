import { CHALLENGES } from '../../src/features/curriculum';
import { challengeForDate } from '../../src/features/challenges/daily';
import { dayNumber } from '../../src/utils/date';

describe('daily challenge', () => {
  it('returns the same challenge all day', () => {
    const morning = new Date(2026, 11, 22, 8, 15);
    const evening = new Date(2026, 11, 22, 22, 45);
    expect(challengeForDate(morning).id).toBe(challengeForDate(evening).id);
  });

  it('moves to the next challenge the following day', () => {
    const today = challengeForDate(new Date(2026, 11, 22, 12));
    const tomorrow = challengeForDate(new Date(2026, 11, 23, 12));
    expect(today.id).not.toBe(tomorrow.id);
  });

  it('cycles through the whole catalogue and never returns undefined', () => {
    const seen = new Set<string>();
    for (let offset = 0; offset < CHALLENGES.length; offset += 1) {
      seen.add(challengeForDate(new Date(2026, 0, 1 + offset, 12)).id);
    }
    expect(seen.size).toBe(CHALLENGES.length);
  });

  it('counts calendar days in local time, not in hours', () => {
    expect(dayNumber(new Date(2026, 11, 22, 0, 1))).toBe(dayNumber(new Date(2026, 11, 22, 23, 59)));
    expect(dayNumber(new Date(2026, 11, 23, 0, 1))).toBe(dayNumber(new Date(2026, 11, 22, 23, 59)) + 1);
  });
});
