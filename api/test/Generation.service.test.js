
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

vi.mock('../src/models/Document.js', () => ({
  Document: {
    findById: vi.fn(),
    updateOne: vi.fn(),
    updateMany: vi.fn(),
  },
}));

vi.mock('../src/services/extraction/extractor.service.js', () => ({
  extractText: vi.fn(),
}));

vi.mock('../src/services/ai/gemini.service.js', () => ({
  generateStudyMaterial: vi.fn(),
}));

vi.mock('../src/services/studyMaterial.service.js', () => ({
  saveStudyMaterial: vi.fn(),
}));

vi.mock('../src/utils/ProcessingError.js', () => ({
  ProcessingError: class ProcessingError extends Error {},
}));

import { Document } from '../src/models/Document.js';
import { extractText } from '../src/services/extraction/extractor.service.js';
import { generateStudyMaterial } from '../src/services/ai/gemini.service.js';
import { saveStudyMaterial } from '../src/services/studyMaterial.service.js';
import { ProcessingError } from '../src/utils/ProcessingError.js';

import {
  processDocument,
  startProcessing,
  failStuckDocuments,
} from '../src/services/generation.service.js';

const mockFindById = (doc) =>
  Document.findById.mockReturnValue({
    select: vi.fn().mockResolvedValue(doc),
  });

const makeDoc = (overrides = {}) => ({
  fileUrl: 'file-123.pdf',
  fileType: 'pdf',
  generate: { summary: true, quiz: true, flashcards: true },
  save: vi.fn().mockResolvedValue(undefined),
  ...overrides,
});

const GOOD_TEXT = 'This is a long enough piece of study text. '.repeat(5);

const MATERIAL = {
  questionCount: 10,
  flashcardCount: 15,
  summaryPreview: 'A short summary',
};

beforeEach(() => {
  Document.findById.mockReset();
  Document.updateOne.mockReset().mockResolvedValue({});
  Document.updateMany.mockReset();

  extractText.mockReset();
  generateStudyMaterial.mockReset();

  saveStudyMaterial.mockReset().mockResolvedValue(MATERIAL);

  vi.spyOn(console, 'error').mockImplementation(() => {});
  vi.spyOn(console, 'log').mockImplementation(() => {});
});

afterEach(() => vi.restoreAllMocks());

describe('processDocument', () => {
  it('loads the document including the hidden fields', async () => {
    const select = vi.fn().mockResolvedValue(null);
    Document.findById.mockReturnValue({ select });

    await processDocument('doc1');

    expect(Document.findById).toHaveBeenCalledWith('doc1');
    expect(select).toHaveBeenCalledWith('+fileUrl +extractedText');
  });

  it('does nothing when the document no longer exists', async () => {
    mockFindById(null);

    await processDocument('missing');

    expect(extractText).not.toHaveBeenCalled();
    expect(Document.updateOne).not.toHaveBeenCalled();
  });

  it('extracts, generates and marks the document ready', async () => {
    const doc = makeDoc({
      status: 'processing',
      errorMessage: 'old error',
    });

    mockFindById(doc);
    extractText.mockResolvedValue(GOOD_TEXT);
    generateStudyMaterial.mockResolvedValue(MATERIAL);

    await processDocument('doc1');

    expect(extractText).toHaveBeenCalledWith('file-123.pdf', 'pdf');

    expect(generateStudyMaterial).toHaveBeenCalledWith(
      GOOD_TEXT,
      doc.generate
    );

    expect(saveStudyMaterial).toHaveBeenCalledWith(doc, MATERIAL);

    expect(doc).toMatchObject({
      extractedText: GOOD_TEXT,
      questionCount: 10,
      flashcardCount: 15,
      summaryPreview: 'A short summary',
      status: 'ready',
      errorMessage: null,
    });

    expect(doc.save).toHaveBeenCalledTimes(2);
    expect(Document.updateOne).not.toHaveBeenCalled();
  });

  it('saves extracted text before calling the AI service', async () => {
    const doc = makeDoc();

    mockFindById(doc);
    extractText.mockResolvedValue(GOOD_TEXT);
    generateStudyMaterial.mockResolvedValue(MATERIAL);

    await processDocument('doc1');

    expect(doc.save.mock.invocationCallOrder[0]).toBeLessThan(
      generateStudyMaterial.mock.invocationCallOrder[0]
    );
  });

  it('truncates text longer than 150,000 characters', async () => {
    const doc = makeDoc();

    mockFindById(doc);
    extractText.mockResolvedValue('x'.repeat(350_000));
    generateStudyMaterial.mockResolvedValue(MATERIAL);

    await processDocument('doc1');

    expect(doc.extractedText).toHaveLength(150_000);
    expect(generateStudyMaterial.mock.calls[0][0]).toHaveLength(150_000);
  });

  it('accepts text of exactly 50 characters', async () => {
    const doc = makeDoc();

    mockFindById(doc);
    extractText.mockResolvedValue('x'.repeat(50));
    generateStudyMaterial.mockResolvedValue(MATERIAL);

    await processDocument('doc1');

    expect(doc.status).toBe('ready');
  });

  it('fails when extracted text is under 50 characters', async () => {
    const doc = makeDoc();

    mockFindById(doc);
    extractText.mockResolvedValue('x'.repeat(49));

    await processDocument('doc1');

    expect(generateStudyMaterial).not.toHaveBeenCalled();
    expect(doc.save).not.toHaveBeenCalled();

    expect(Document.updateOne).toHaveBeenCalledWith(
      { _id: 'doc1' },
      {
        status: 'failed',
        errorMessage:
          'No readable text found in this file. Scanned or image-only PDFs are not supported.',
      }
    );
  });

  it('shows ProcessingError messages to the user', async () => {
    mockFindById(makeDoc());

    extractText.mockRejectedValue(
      new ProcessingError('This PDF is password protected.')
    );

    await processDocument('doc1');

    expect(Document.updateOne).toHaveBeenCalledWith(
      { _id: 'doc1' },
      {
        status: 'failed',
        errorMessage: 'This PDF is password protected.',
      }
    );
  });

  it('hides unexpected extraction error details', async () => {
    mockFindById(makeDoc());

    extractText.mockRejectedValue(
      new Error('ENOENT: /secret/path/file.pdf')
    );

    await processDocument('doc1');

    expect(Document.updateOne).toHaveBeenCalledWith(
      { _id: 'doc1' },
      {
        status: 'failed',
        errorMessage: 'Something went wrong while processing. Try again.',
      }
    );
  });

  it('marks the document failed when AI generation throws', async () => {
    const doc = makeDoc();

    mockFindById(doc);
    extractText.mockResolvedValue(GOOD_TEXT);

    generateStudyMaterial.mockRejectedValue(
      new Error('Gemini quota exceeded')
    );

    await processDocument('doc1');

    expect(doc.status).not.toBe('ready');

    expect(Document.updateOne).toHaveBeenCalledWith(
      { _id: 'doc1' },
      {
        status: 'failed',
        errorMessage: 'Something went wrong while processing. Try again.',
      }
    );

    expect(console.error).toHaveBeenCalled();
  });
});

describe('startProcessing', () => {
  it('runs processDocument in the background without blocking the caller', async () => {
    mockFindById(makeDoc());

    extractText.mockResolvedValue(GOOD_TEXT);
    generateStudyMaterial.mockResolvedValue(MATERIAL);

    startProcessing('doc1');

    expect(Document.findById).not.toHaveBeenCalled();

    await vi.waitFor(() =>
      expect(generateStudyMaterial).toHaveBeenCalled()
    );

    expect(Document.findById).toHaveBeenCalledWith('doc1');
  });

  it('never throws when processing fails unexpectedly', async () => {
    Document.findById.mockImplementation(() => {
      throw new Error('connection lost');
    });

    expect(() => startProcessing('doc1')).not.toThrow();

    await vi.waitFor(() =>
      expect(console.error).toHaveBeenCalledWith(
        '[processing] unexpected error:',
        expect.any(Error)
      )
    );
  });
});

describe('failStuckDocuments', () => {
  it('marks all processing documents as failed and logs the count', async () => {
    Document.updateMany.mockResolvedValue({ modifiedCount: 3 });

    await failStuckDocuments();

    expect(Document.updateMany).toHaveBeenCalledWith(
      { status: 'processing' },
      {
        status: 'failed',
        errorMessage: 'Processing was interrupted. Please upload again.',
      }
    );

    expect(console.log).toHaveBeenCalledWith(
      'Marked 3 interrupted document(s) as failed'
    );
  });

  it('stays quiet when nothing was stuck', async () => {
    Document.updateMany.mockResolvedValue({ modifiedCount: 0 });

    await failStuckDocuments();

    expect(console.log).not.toHaveBeenCalled();
  });
});
