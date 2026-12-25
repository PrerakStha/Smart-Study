import { describe, it, expect } from 'vitest';
import { extractPdfText } from '../src/services/extraction/pdf.extractor.js';

describe('extractPdfText', () => {
  it('gives a clear error for a broken PDF', async () => {
    await expect(extractPdfText(Buffer.from('not a pdf'))).rejects.toThrow('could not be read');
  });
});