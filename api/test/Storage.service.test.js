import { describe, it, expect } from 'vitest';
import fs from 'node:fs/promises';
import { readFileHead, removeFile } from '../src/services/storage/index.js';

const name = 'storage-test.txt';
const file = new URL(`../uploads/${name}`, import.meta.url);

describe('local storage', () => {
  it('reads only the first bytes, then removes the file', async () => {
    await fs.writeFile(file, 'hello world');
    expect((await readFileHead(name, 5)).toString()).toBe('hello');

    await removeFile(name);
    await expect(fs.access(file)).rejects.toThrow();
  });
});