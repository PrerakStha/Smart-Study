import { describe, it, expect } from 'vitest';
import { computeStreak } from '../src/utils/streak.js';

const now = new Date('2026-12-23T06:00:00Z'); // 11:45 am, 23 Dec in Kathmandu
const day = (d) => `2026-12-${d}T06:00:00Z`;

describe('computeStreak', () => {
  it('is 0 with no activity', () => {
    expect(computeStreak([], now)).toBe(0);
  });

  it('counts days in a row ending today', () => {
    expect(computeStreak([day(21), day(22), day(23)], now)).toBe(3);
  });

  it('stays alive when the last activity was yesterday', () => {
    expect(computeStreak([day(21), day(22)], now)).toBe(2);
  });

  it('breaks after a missed day', () => {
    expect(computeStreak([day(20), day(21)], now)).toBe(0);
  });

  it('counts two activities on one day once', () => {
    expect(computeStreak([day(23), day(23)], now)).toBe(1);
  });

  it('uses Kathmandu midnight, not UTC midnight', () => {
    const dates = ['2026-12-22T18:00:00Z', '2026-12-22T18:30:00Z'];
    expect(computeStreak(dates, now)).toBe(2);
  });
});
