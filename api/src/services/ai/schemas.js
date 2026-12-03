import { z } from 'zod';

export const MIN_QUESTIONS = 3;
export const MIN_FLASHCARDS = 5;
const MAX_QUESTIONS = 20;
const MAX_FLASHCARDS = 30;

// Thrown when Gemini's reply can't be used; the caller retries once
export class InvalidOutputError extends Error {}

// ─────────────────────────────────────────────────────────────────────────
// 1. JSON Schema we SEND to Gemini (it shapes the reply).
//    Gemini may ignore fine constraints, so everything is re-checked below.
// ─────────────────────────────────────────────────────────────────────────
const summaryJson = {
  type: 'object',
  properties: {
    content: { type: 'string', description: 'The summary, written as plain paragraphs.' },
    keyPoints: { type: 'array', items: { type: 'string' }, description: 'Short key points.' },
  },
  required: ['content', 'keyPoints'],
};

const questionJson = {
  type: 'object',
  properties: {
    question: { type: 'string' },
    options: { type: 'array', items: { type: 'string' }, minItems: 4, maxItems: 4 },
    correctIndex: { type: 'integer', description: 'Index (0 to 3) of the correct option.' },
    explanation: { type: 'string' },
    topic: { type: 'string', description: 'Short concept name, 1 to 4 words.' },
  },
  required: ['question', 'options', 'correctIndex', 'explanation', 'topic'],
};

const flashcardJson = {
  type: 'object',
  properties: { front: { type: 'string' }, back: { type: 'string' } },
  required: ['front', 'back'],
};

// FR8: only ask for what the user selected
export function buildResponseJsonSchema(options) {
  const properties = {};
  if (options.summary) properties.summary = summaryJson;
  if (options.quiz) properties.questions = { type: 'array', items: questionJson };
  if (options.flashcards) properties.flashcards = { type: 'array', items: flashcardJson };
  return { type: 'object', properties, required: Object.keys(properties) };
}

// ─────────────────────────────────────────────────────────────────────────
// 2. Zod validation of what comes BACK (FR12)
// ─────────────────────────────────────────────────────────────────────────
const summarySchema = z.object({
  content: z.string().trim().min(20),
  keyPoints: z.array(z.string().trim().min(3)).min(1).max(15),
});

const questionSchema = z
  .object({
    question: z.string().trim().min(5),
    options: z.array(z.string().trim().min(1)).length(4),
    correctIndex: z.number().int().min(0).max(3),
    explanation: z.string().trim().min(5),
    topic: z.string().trim().min(2).max(80),
  })
  .refine((q) => new Set(q.options.map((o) => o.toLowerCase())).size === 4, {
    message: 'options must be distinct',
  });

const flashcardSchema = z.object({
  front: z.string().trim().min(2),
  back: z.string().trim().min(1),
});

// One bad item shouldn't throw away a whole quiz: keep the valid ones
function keepValid(schema, items) {
  if (!Array.isArray(items)) return [];
  return items.map((i) => schema.safeParse(i)).filter((r) => r.success).map((r) => r.data);
}

function dedupe(items, keyOf) {
  const seen = new Set();
  return items.filter((item) => {
    const key = keyOf(item).toLowerCase().replace(/\s+/g, ' ').trim();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

// Returns { summary | null, questions: [], flashcards: [] } or throws InvalidOutputError
export function validateMaterial(raw, options) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new InvalidOutputError('reply is not a JSON object');
  }

  const out = { summary: null, questions: [], flashcards: [] };

  if (options.summary) {
    const parsed = summarySchema.safeParse(raw.summary);
    if (!parsed.success) throw new InvalidOutputError('summary missing or malformed');
    out.summary = parsed.data;
  }

  if (options.quiz) {
    out.questions = dedupe(keepValid(questionSchema, raw.questions), (q) => q.question).slice(0, MAX_QUESTIONS);
    if (out.questions.length < MIN_QUESTIONS) {
      throw new InvalidOutputError(`only ${out.questions.length} valid question(s)`);
    }
  }

  if (options.flashcards) {
    out.flashcards = dedupe(keepValid(flashcardSchema, raw.flashcards), (c) => c.front).slice(0, MAX_FLASHCARDS);
    if (out.flashcards.length < MIN_FLASHCARDS) {
      throw new InvalidOutputError(`only ${out.flashcards.length} valid flashcard(s)`);
    }
  }

  return out;
}