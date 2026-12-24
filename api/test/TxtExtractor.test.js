import { describe, it, expect } from 'vitest';
import { extractTxtText } from '../src/services/extraction/txt.extractor.js';

describe('extractTxtText', () => {
  it('reads plain text', () => {
    expect(extractTxtText(Buffer.from('hello'))).toBe('hello');
  });

  it('removes the hidden BOM mark', () => {
    expect(extractTxtText(Buffer.from('\uFEFFhello'))).toBe('hello');
  });
});