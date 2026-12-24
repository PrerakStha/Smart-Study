import { describe, expect, it } from 'vitest';
import { validateFile } from './Dropzone';

describe('validateFile', () => {
  it('accepts a PDF', () => {
    expect(validateFile({ name: 'notes.pdf', size: 100 })).toBeNull();
  });

  it('rejects other file types', () => {
    expect(validateFile({ name: 'photo.png', size: 100 })).toMatch('Only PDF and TXT');
  });

  it('rejects an empty file', () => {
    expect(validateFile({ name: 'notes.txt', size: 0 })).toBe('This file is empty.');
  });
});