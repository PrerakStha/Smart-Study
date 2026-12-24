import { describe, it, expect } from 'vitest';
import { uploadOptionsSchema } from '../src/validators/document.validator.js';

describe('upload options', () => {
  it('generates everything by default', () => {
    expect(uploadOptionsSchema.parse({})).toEqual({ summary: true, quiz: true, flashcards: true });
  });

  it('needs at least one option', () => {
    const none = { summary: 'false', quiz: 'false', flashcards: 'false' };
    expect(uploadOptionsSchema.safeParse(none).success).toBe(false);
  });
});