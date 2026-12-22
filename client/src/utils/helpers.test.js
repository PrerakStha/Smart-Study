import { describe, expect, it } from 'vitest';
import { normalizeStreak } from './streak';
import { buildPracticeSet } from './practice';
import { shuffle } from './shuffle';

describe('normalizeStreak', () => {
  it('handles null / undefined', () => {
    expect(normalizeStreak(null)).toEqual({ current: 0, longest: 0 });
    expect(normalizeStreak(undefined)).toEqual({ current: 0, longest: 0 });
  });
  it('handles a plain number', () => {
    expect(normalizeStreak(4)).toEqual({ current: 4, longest: 4 });
  });
  it('handles the usual object shapes', () => {
    expect(normalizeStreak({ current: 2, longest: 7 })).toEqual({ current: 2, longest: 7 });
    expect(normalizeStreak({ currentStreak: 3, longestStreak: 3 })).toEqual({ current: 3, longest: 3 });
    expect(normalizeStreak({ days: 5 })).toEqual({ current: 5, longest: 5 });
  });
  it('never reports a longest streak below the current one', () => {
    expect(normalizeStreak({ current: 6, longest: 2 })).toEqual({ current: 6, longest: 6 });
  });
});

describe('buildPracticeSet', () => {
  const q = (id, topic) => ({ id, topic, questionText: id });
  const materials = [
    { quiz: { questions: [q('a', 'Keys'), q('b', 'Joins'), q('c', 'keys ')] } },
    { quiz: null },
    { quiz: { questions: [q('d', 'Normalization'), q('e', 'Keys')] } },
  ];

  it('keeps only questions on weak topics, ignoring case and spaces', () => {
    const set = buildPracticeSet(materials, [{ topic: 'Keys' }]);
    expect(set.map((x) => x.id).sort()).toEqual(['a', 'c', 'e']);
  });
  it('works across several weak topics and documents without a quiz', () => {
    const set = buildPracticeSet(materials, [{ topic: 'Keys' }, { topic: 'Normalization' }]);
    expect(set).toHaveLength(4);
  });
  it('caps the size', () => {
    expect(buildPracticeSet(materials, [{ topic: 'Keys' }, { topic: 'Joins' }, { topic: 'Normalization' }], 2)).toHaveLength(2);
  });
  it('returns nothing when no topic matches', () => {
    expect(buildPracticeSet(materials, [{ topic: 'Networking' }])).toEqual([]);
  });
});

describe('shuffle', () => {
  it('keeps every item and does not change the original', () => {
    const list = [1, 2, 3, 4, 5, 6];
    const out = shuffle(list);
    expect(out.sort()).toEqual([1, 2, 3, 4, 5, 6]);
    expect(list).toEqual([1, 2, 3, 4, 5, 6]);
  });
});
