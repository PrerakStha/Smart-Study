import { describe, it, expect, vi, afterEach } from 'vitest';
import { saveStudyMaterial } from '../src/services/studyMaterial.service.js';
import { Summary } from '../src/models/Summary.js';
import { Quiz } from '../src/models/Quiz.js';
import { Question } from '../src/models/Question.js';
import { Flashcard } from '../src/models/Flashcard.js';

const doc = { _id: 'd1', userId: 'u1', fileName: 'db.pdf' };

afterEach(() => vi.restoreAllMocks());

describe('saveStudyMaterial', () => {
  it('shortens a long summary for the preview', async () => {
    vi.spyOn(Summary, 'create').mockResolvedValue({});
    const material = { summary: { content: 'word '.repeat(100), keyPoints: [] }, questions: [], flashcards: [] };

    const result = await saveStudyMaterial(doc, material);
    expect(result.summaryPreview.length).toBeLessThanOrEqual(201);
    expect(result.summaryPreview.endsWith('…')).toBe(true);
  });

  it('cleans up if saving fails', async () => {
    vi.spyOn(Flashcard, 'insertMany').mockRejectedValue(new Error('db down'));
    vi.spyOn(Quiz, 'find').mockReturnValue({ select: async () => [] });
    for (const model of [Question, Quiz, Summary]) vi.spyOn(model, 'deleteMany').mockResolvedValue({});
    const remove = vi.spyOn(Flashcard, 'deleteMany').mockResolvedValue({});

    const material = { questions: [], flashcards: [{ front: 'Q', back: 'A' }] };
    await expect(saveStudyMaterial(doc, material)).rejects.toThrow('db down');
    expect(remove).toHaveBeenCalledWith({ documentId: 'd1' });
  });
});