import { describe, it, expect } from 'vitest';
import { cleanJson } from '../src/utils/cleanJson.js';

describe('cleanJson', () => {
  it('renames _id to id and drops __v', () => {
    const out = cleanJson(null, { _id: 'abc', __v: 0, front: 'Term' });
    expect(out).toEqual({ id: 'abc', front: 'Term' });
  });
});
