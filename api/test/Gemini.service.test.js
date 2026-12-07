// api/test/Gemini.service.test.js
//
// No module mocking is needed: generateStudyMaterial accepts `deps.client`,
// so we pass in a fake Gemini client and never touch the real API.

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { ApiError as GeminiApiError } from '@google/genai';
import { generateStudyMaterial } from '../src/services/ai/gemini.service.js';
import { ProcessingError } from '../src/utils/ProcessingError.js';

// --- fixtures (match the rules in schemas.js) --------------------------------

const OPTIONS = { summary: true, quiz: true, flashcards: true };

const makeQuestion = (n) => ({
  question: `Sample question number ${n}?`,
  options: [`Option A${n}`, `Option B${n}`, `Option C${n}`, `Option D${n}`],
  correctIndex: 1,
  explanation: `Explanation for question ${n}.`,
  topic: `Topic ${n}`,
});

const VALID_MATERIAL = {
  summary: {
    content: 'This is a short summary of the document used for testing.',
    keyPoints: ['First key point', 'Second key point'],
  },
  questions: [1, 2, 3].map(makeQuestion),
  flashcards: [1, 2, 3, 4, 5].map((n) => ({ front: `Term ${n}`, back: `Definition ${n}` })),
};

// --- helpers -----------------------------------------------------------------

// Fake Gemini client. `replies` is a list of: a response object, or an Error to throw.
// The last entry repeats if the service calls more times than there are entries.
function makeClient(...replies) {
  const calls = [];
  const client = {
    calls,
    models: {
      generateContent: async (args) => {
        calls.push(args);
        const next = replies[Math.min(calls.length - 1, replies.length - 1)];
        if (next instanceof Error) throw next;
        return next;
      },
    },
  };
  return client;
}

const textReply = (text) => ({ text });
const jsonReply = (obj) => ({ text: JSON.stringify(obj) });

// Silence and capture console noise from the service.
let logs;
let original;
beforeEach(() => {
  logs = { error: [], warn: [] };
  original = { error: console.error, warn: console.warn };
  console.error = (...a) => logs.error.push(a.join(' '));
  console.warn = (...a) => logs.warn.push(a.join(' '));
});
afterEach(() => {
  console.error = original.error;
  console.warn = original.warn;
});

async function getError(promise) {
  try {
    await promise;
  } catch (err) {
    return err;
  }
  throw new Error('Expected promise to reject, but it resolved');
}

// --- tests -------------------------------------------------------------------

describe('generateStudyMaterial', () => {
  describe('success path', () => {
    it('returns validated material from a clean JSON reply', async () => {
      const client = makeClient(jsonReply(VALID_MATERIAL));

      const result = await generateStudyMaterial('document text', OPTIONS, { client });

      expect(result.summary.content).toBe(VALID_MATERIAL.summary.content);
      expect(result.questions).toHaveLength(3);
      expect(result.flashcards).toHaveLength(5);
      expect(client.calls).toHaveLength(1);
    });

    it('sends the expected request config to Gemini', async () => {
      const client = makeClient(jsonReply(VALID_MATERIAL));

      await generateStudyMaterial('document text', OPTIONS, { client });

      const req = client.calls[0];
      expect(req.model).toBeTruthy();
      expect(req.contents).toBeTruthy();
      expect(req.config.temperature).toBe(0.3);
      expect(req.config.responseMimeType).toBe('application/json');
      expect(req.config.responseJsonSchema).toBeTruthy();
      expect(req.config.systemInstruction).toBeTruthy();
    });

    it('accepts JSON wrapped in markdown code fences', async () => {
      const fenced = '```json\n' + JSON.stringify(VALID_MATERIAL) + '\n```';
      const client = makeClient(textReply(fenced));

      const result = await generateStudyMaterial('document text', OPTIONS, { client });

      expect(result.questions).toHaveLength(3);
      expect(client.calls).toHaveLength(1);
    });

    it('only returns what the user selected (summary only)', async () => {
      const client = makeClient(jsonReply({ summary: VALID_MATERIAL.summary }));

      const result = await generateStudyMaterial(
        'document text',
        { summary: true, quiz: false, flashcards: false },
        { client }
      );

      expect(result.summary).toBeTruthy();
      expect(result.questions).toEqual([]);
      expect(result.flashcards).toEqual([]);
    });
  });

  describe('retry on unusable output', () => {
    it('retries once when the first reply is not valid JSON, then succeeds', async () => {
      const client = makeClient(textReply('{"summary": {"content": "cut off'), jsonReply(VALID_MATERIAL));

      const result = await generateStudyMaterial('document text', OPTIONS, { client });

      expect(result.questions).toHaveLength(3);
      expect(client.calls).toHaveLength(2);
      expect(logs.warn.some((l) => l.includes('attempt 1/2'))).toBe(true);
    });

    it('retries once when the first reply is empty', async () => {
      const client = makeClient({ text: '' }, jsonReply(VALID_MATERIAL));

      const result = await generateStudyMaterial('document text', OPTIONS, { client });

      expect(result.questions).toHaveLength(3);
      expect(client.calls).toHaveLength(2);
    });

    it('retries once when JSON parses but fails schema validation', async () => {
      const client = makeClient(jsonReply({ unexpected: 'shape' }), jsonReply(VALID_MATERIAL));

      const result = await generateStudyMaterial('document text', OPTIONS, { client });

      expect(result.questions).toHaveLength(3);
      expect(client.calls).toHaveLength(2);
    });

    it('retries when there are too few valid questions', async () => {
      const tooFew = { ...VALID_MATERIAL, questions: [makeQuestion(1)] };
      const client = makeClient(jsonReply(tooFew), jsonReply(VALID_MATERIAL));

      const result = await generateStudyMaterial('document text', OPTIONS, { client });

      expect(result.questions).toHaveLength(3);
      expect(client.calls).toHaveLength(2);
    });

    it('gives up with a ProcessingError after 2 unusable replies', async () => {
      const client = makeClient(textReply('not json at all'));

      const err = await getError(generateStudyMaterial('document text', OPTIONS, { client }));

      expect(err).toBeInstanceOf(ProcessingError);
      expect(err.message).toMatch(/Could not generate reliable study material/);
      expect(client.calls).toHaveLength(2);
    });
  });

  describe('API error mapping (no output-retry)', () => {
    it.each([
      [429, /busy or its usage limit/],
      [500, /temporarily unavailable/],
      [503, /temporarily unavailable/],
      [400, /unavailable right now.*contact the team/],
      [401, /unavailable right now.*contact the team/],
      [403, /unavailable right now.*contact the team/],
      [404, /unavailable right now.*contact the team/],
    ])('maps HTTP %i to a safe user message', async (status, pattern) => {
      const client = makeClient(new GeminiApiError({ message: 'raw sdk detail', status }));

      const err = await getError(generateStudyMaterial('document text', OPTIONS, { client }));

      expect(err).toBeInstanceOf(ProcessingError);
      expect(err.message).toMatch(pattern);
      expect(client.calls).toHaveLength(1); // HTTP errors are not retried here
    });

    it('does not leak raw SDK details to the user, only to the log', async () => {
      const client = makeClient(new GeminiApiError({ message: 'secret key abc123 invalid', status: 401 }));

      const err = await getError(generateStudyMaterial('document text', OPTIONS, { client }));

      expect(err.message).not.toContain('abc123');
      expect(logs.error.some((l) => l.includes('abc123'))).toBe(true);
    });

    it('maps a network failure to a "could not reach" message', async () => {
      const client = makeClient(new Error('ECONNRESET'));

      const err = await getError(generateStudyMaterial('document text', OPTIONS, { client }));

      expect(err).toBeInstanceOf(ProcessingError);
      expect(err.message).toMatch(/Could not reach the AI service/);
      expect(client.calls).toHaveLength(1);
    });
  });

  describe('blocked prompts', () => {
    it('throws a ProcessingError without retrying when the prompt is blocked', async () => {
      const client = makeClient({ promptFeedback: { blockReason: 'SAFETY' }, text: '' });

      const err = await getError(generateStudyMaterial('document text', OPTIONS, { client }));

      expect(err).toBeInstanceOf(ProcessingError);
      expect(err.message).toMatch(/could not process this document/);
      expect(client.calls).toHaveLength(1);
      expect(logs.error.some((l) => l.includes('SAFETY'))).toBe(true);
    });
  });

  describe('missing client', () => {
    it('throws a ProcessingError when no client is available', async () => {
      // Depends on config/gemini.js returning null when GEMINI_API_KEY is empty.
      const saved = process.env.GEMINI_API_KEY;
      delete process.env.GEMINI_API_KEY;
      try {
        const err = await getError(generateStudyMaterial('document text', OPTIONS));
        expect(err).toBeInstanceOf(ProcessingError);
        expect(err.message).toMatch(/not available right now/);
      } finally {
        if (saved !== undefined) process.env.GEMINI_API_KEY = saved;
      }
    });
  });
});
