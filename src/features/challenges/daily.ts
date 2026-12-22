import { CHALLENGES, type Challenge } from '../curriculum';
import { dayNumber } from '../../utils/date';

/**
 * The daily challenge is chosen by the calendar, not at random, so the same day
 * shows the same challenge on every launch and the choice can be tested.
 */
export function challengeForDate(date: Date = new Date()): Challenge {
  const index = ((dayNumber(date) % CHALLENGES.length) + CHALLENGES.length) % CHALLENGES.length;
  return CHALLENGES[index];
}
