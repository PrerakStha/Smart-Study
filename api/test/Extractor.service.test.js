import { describe, it, expect, vi } from 'vitest';
import { extractText } from '../src/services/extraction/extractor.service.js';
import { readFile } from '../src/services/storage/index.js';

vi.mock('../src/services/storage/index.js', () => ({ readFile: vi.fn() }));

describe('extractText', () => {
  it('tidies spaces and blank lines', async () => {
    readFile.mockResolvedValue(Buffer.from('  one  \r\n\r\n\r\n\r\ntwo  '));
    expect(await extractText('a.txt', 'txt')).toBe('one\n\ntwo');
  });
});