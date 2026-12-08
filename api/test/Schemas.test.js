// api/test/Schemas.test.js
//
// Direct tests for schemas.js: the validation that protects the app
// from unusable Gemini output (FR12), and the schema we send to Gemini (FR8).

import { describe, it, expect } from 'vitest';
import {
  MIN_QUESTIONS,
  MIN_FLASHCARDS,
  InvalidOutputError,
  buildResponseJsonSchema,
  validateMaterial,
} from '../src/services/ai/schemas.js';

// --- fixtures ----------------------------------------------------------------

const ALL = { summary: true, quiz: true, flashcards: true };

const makeQuestion = (n, overrides = {}) => ({
  question: `Sample question number ${n}?`,
  options: [`Option A${n}`, `Option B${n}`, `Option C${n}`, `Option D${n}`],
  correctIndex: 1,
  explanation: `Explanation for question ${n}.`,
  topic: `Topic ${n}`,
  ...overrides,
});

const makeCard = (n, overrides = {}) => ({
  front: `Term ${n}`,
  back: `Definition ${n}`,
  ...overrides,
});

const makeQuestions = (count) => Array.from({ length: count }, (_, i) => makeQuestion(i + 1));
const makeCards = (count) => Array.from({ length: count }, (_, i) => makeCard(i + 1));

const VALID_SUMMARY = {
  content: 'This is a summary that is comfortably longer than twenty characters.',
  keyPoints: ['First key point', 'Second key point'],
};

const validRaw = () => ({
  summary: VALID_SUMMARY,
  questions: makeQuestions(MIN_QUESTIONS),
  flashcards: makeCards(MIN_FLASHCARDS),
});

// Runs fn and returns the thrown error (fails if nothing is thrown).
function getThrown(fn) {
  try {
    fn();
  } catch (err) {
    return err;
  }
  throw new Error('Expected function to throw, but it did not');
}

// --- buildResponseJsonSchema -------------------------------------------------

describe('buildResponseJsonSchema', () => {
  it('includes every section when all options are selected', () => {
    const schema = buildResponseJsonSchema(ALL);

    expect(schema.type).toBe('object');
    expect(Object.keys(schema.properties).sort()).toEqual(['flashcards', 'questions', 'summary']);
    expect(schema.required.sort()).toEqual(['flashcards', 'questions', 'summary']);
  });

  it('includes only the summary when only summary is selected', () => {
    const schema = buildResponseJsonSchema({ summary: true, quiz: false, flashcards: false });

    expect(Object.keys(schema.properties)).toEqual(['summary']);
    expect(schema.required).toEqual(['summary']);
  });

  it('includes only questions when only quiz is selected', () => {
    const schema = buildResponseJsonSchema({ summary: false, quiz: true, flashcards: false });

    expect(Object.keys(schema.properties)).toEqual(['questions']);
    expect(schema.properties.questions.type).toBe('array');
  });

  it('includes only flashcards when only flashcards are selected', () => {
    const schema = buildResponseJsonSchema({ summary: false, quiz: false, flashcards: true });

    expect(Object.keys(schema.properties)).toEqual(['flashcards']);
    expect(schema.properties.flashcards.type).toBe('array');
  });

  it('asks for exactly 4 options per question', () => {
    const schema = buildResponseJsonSchema({ quiz: true });
    const options = schema.properties.questions.items.properties.options;

    expect(options.minItems).toBe(4);
    expect(options.maxItems).toBe(4);
  });

  it('returns an empty schema when nothing is selected', () => {
    const schema = buildResponseJsonSchema({});

    expect(schema.properties).toEqual({});
    expect(schema.required).toEqual([]);
  });
});

// --- validateMaterial: overall shape -----------------------------------------

describe('validateMaterial: reply shape', () => {
  it('returns cleaned material for a fully valid reply', () => {
    const result = validateMaterial(validRaw(), ALL);

    expect(result.summary.content).toBe(VALID_SUMMARY.content);
    expect(result.questions).toHaveLength(MIN_QUESTIONS);
    expect(result.flashcards).toHaveLength(MIN_FLASHCARDS);
  });

  it.each([
    ['null', null],
    ['undefined', undefined],
    ['a string', 'hello'],
    ['a number', 42],
    ['an array', []],
  ])('throws InvalidOutputError when the reply is %s', (_label, raw) => {
    const err = getThrown(() => validateMaterial(raw, ALL));

    expect(err).toBeInstanceOf(InvalidOutputError);
    expect(err.message).toMatch(/not a JSON object/);
  });

  it('only validates what the user selected', () => {
    // summary is garbage, but the user only asked for a quiz, so it is ignored
    const raw = { summary: 'garbage', questions: makeQuestions(MIN_QUESTIONS) };

    const result = validateMaterial(raw, { quiz: true });

    expect(result.summary).toBeNull();
    expect(result.questions).toHaveLength(MIN_QUESTIONS);
    expect(result.flashcards).toEqual([]);
  });
});

// --- validateMaterial: summary -----------------------------------------------

describe('validateMaterial: summary', () => {
  it('accepts a valid summary', () => {
    const result = validateMaterial({ summary: VALID_SUMMARY }, { summary: true });

    expect(result.summary.keyPoints).toEqual(VALID_SUMMARY.keyPoints);
  });

  it('trims whitespace', () => {
    const raw = { summary: { content: `   ${VALID_SUMMARY.content}   `, keyPoints: ['  padded point  '] } };

    const result = validateMaterial(raw, { summary: true });

    expect(result.summary.content).toBe(VALID_SUMMARY.content);
    expect(result.summary.keyPoints).toEqual(['padded point']);
  });

  it.each([
    ['missing', undefined],
    ['not an object', 'just a string'],
    ['content too short (under 20 chars)', { content: 'Too short', keyPoints: ['A point'] }],
    ['no key points', { content: VALID_SUMMARY.content, keyPoints: [] }],
    ['key point too short', { content: VALID_SUMMARY.content, keyPoints: ['ab'] }],
    [
      'more than 15 key points',
      { content: VALID_SUMMARY.content, keyPoints: Array.from({ length: 16 }, (_, i) => `Key point ${i}`) },
    ],
    ['key points not an array', { content: VALID_SUMMARY.content, keyPoints: 'a point' }],
  ])('throws InvalidOutputError when the summary is %s', (_label, summary) => {
    const err = getThrown(() => validateMaterial({ summary }, { summary: true }));

    expect(err).toBeInstanceOf(InvalidOutputError);
    expect(err.message).toMatch(/summary missing or malformed/);
  });
});

// --- validateMaterial: quiz questions ----------------------------------------

describe('validateMaterial: questions', () => {
  it('accepts valid questions and keeps their fields', () => {
    const result = validateMaterial({ questions: makeQuestions(4) }, { quiz: true });

    expect(result.questions).toHaveLength(4);
    expect(result.questions[0]).toEqual(makeQuestion(1));
  });

  it('trims whitespace in question fields', () => {
    const padded = makeQuestion(1, { question: '   Padded question?   ', topic: '  Padded  ' });
    const raw = { questions: [padded, makeQuestion(2), makeQuestion(3)] };

    const result = validateMaterial(raw, { quiz: true });

    expect(result.questions[0].question).toBe('Padded question?');
    expect(result.questions[0].topic).toBe('Padded');
  });

  it('drops invalid questions but keeps the valid ones', () => {
    const raw = {
      questions: [
        makeQuestion(1),
        makeQuestion(2, { options: ['Only', 'Three', 'Options'] }), // bad: 3 options
        makeQuestion(3),
        makeQuestion(4),
      ],
    };

    const result = validateMaterial(raw, { quiz: true });

    expect(result.questions).toHaveLength(3);
    expect(result.questions.map((q) => q.question)).not.toContain('Sample question number 2?');
  });

  it.each([
    ['correctIndex is 4 (out of range)', { correctIndex: 4 }],
    ['correctIndex is -1', { correctIndex: -1 }],
    ['correctIndex is not an integer', { correctIndex: 1.5 }],
    ['correctIndex is a string', { correctIndex: '1' }],
    ['question text is too short', { question: 'Hi?' }],
    ['explanation is too short', { explanation: 'No' }],
    ['topic is too short', { topic: 'x' }],
    ['topic is too long (over 80 chars)', { topic: 'x'.repeat(81) }],
    ['there are 5 options', { options: ['A1', 'B1', 'C1', 'D1', 'E1'] }],
    ['an option is empty', { options: ['A1', 'B1', 'C1', '   '] }],
    ['options repeat', { options: ['Same', 'Same', 'Other', 'Another'] }],
    ['options repeat with different casing', { options: ['Same', 'SAME', 'Other', 'Another'] }],
  ])('rejects a question when %s', (_label, overrides) => {
    const raw = { questions: [makeQuestion(1, overrides), makeQuestion(2), makeQuestion(3)] };

    // Only 2 valid questions remain, which is below the minimum of 3
    const err = getThrown(() => validateMaterial(raw, { quiz: true }));

    expect(err).toBeInstanceOf(InvalidOutputError);
    expect(err.message).toMatch(/only 2 valid question/);
  });

  it('removes duplicate questions (ignoring case and extra spaces)', () => {
    const raw = {
      questions: [
        makeQuestion(1, { question: 'What is the capital of France?' }),
        makeQuestion(2, { question: 'what is   the capital of FRANCE?' }), // duplicate
        makeQuestion(3),
        makeQuestion(4),
      ],
    };

    const result = validateMaterial(raw, { quiz: true });

    expect(result.questions).toHaveLength(3);
  });

  it(`throws when fewer than ${MIN_QUESTIONS} valid questions remain`, () => {
    const err = getThrown(() => validateMaterial({ questions: makeQuestions(MIN_QUESTIONS - 1) }, { quiz: true }));

    expect(err).toBeInstanceOf(InvalidOutputError);
    expect(err.message).toMatch(/only 2 valid question/);
  });

  it('throws when questions is missing or not an array', () => {
    expect(getThrown(() => validateMaterial({}, { quiz: true }))).toBeInstanceOf(InvalidOutputError);
    expect(getThrown(() => validateMaterial({ questions: 'nope' }, { quiz: true }))).toBeInstanceOf(
      InvalidOutputError
    );
  });

  it('caps the quiz at 20 questions', () => {
    const result = validateMaterial({ questions: makeQuestions(25) }, { quiz: true });

    expect(result.questions).toHaveLength(20);
  });
});

// --- validateMaterial: flashcards --------------------------------------------

describe('validateMaterial: flashcards', () => {
  it('accepts valid flashcards', () => {
    const result = validateMaterial({ flashcards: makeCards(6) }, { flashcards: true });

    expect(result.flashcards).toHaveLength(6);
    expect(result.flashcards[0]).toEqual(makeCard(1));
  });

  it('drops invalid cards but keeps the valid ones', () => {
    const raw = {
      flashcards: [...makeCards(5), makeCard(6, { front: 'x' }), makeCard(7, { back: '' })],
    };

    const result = validateMaterial(raw, { flashcards: true });

    expect(result.flashcards).toHaveLength(5);
  });

  it('removes duplicate cards by front (ignoring case)', () => {
    const raw = { flashcards: [...makeCards(5), makeCard(99, { front: 'TERM 1' })] };

    const result = validateMaterial(raw, { flashcards: true });

    expect(result.flashcards).toHaveLength(5);
  });

  it(`throws when fewer than ${MIN_FLASHCARDS} valid flashcards remain`, () => {
    const err = getThrown(() =>
      validateMaterial({ flashcards: makeCards(MIN_FLASHCARDS - 1) }, { flashcards: true })
    );

    expect(err).toBeInstanceOf(InvalidOutputError);
    expect(err.message).toMatch(/only 4 valid flashcard/);
  });

  it('counts duplicates against the minimum', () => {
    // 5 cards, but two share the same front -> only 4 unique
    const cards = [...makeCards(4), makeCard(5, { front: 'Term 1' })];

    const err = getThrown(() => validateMaterial({ flashcards: cards }, { flashcards: true }));

    expect(err).toBeInstanceOf(InvalidOutputError);
  });

  it('throws when flashcards is missing', () => {
    expect(getThrown(() => validateMaterial({}, { flashcards: true }))).toBeInstanceOf(InvalidOutputError);
  });

  it('caps flashcards at 30', () => {
    const result = validateMaterial({ flashcards: makeCards(35) }, { flashcards: true });

    expect(result.flashcards).toHaveLength(30);
  });
});