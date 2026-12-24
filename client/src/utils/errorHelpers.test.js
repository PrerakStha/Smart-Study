import { describe, expect, it } from 'vitest';
import { getErrorMessage } from './errorHelpers';

describe('getErrorMessage', () => {
  it('handles no server response', () => {
    expect(getErrorMessage({})).toMatch('Cannot reach the server');
  });

  it('shows the server message', () => {
    const err = { response: { data: { message: 'Bad file' } } };
    expect(getErrorMessage(err)).toBe('Bad file');
  });

  it('uses the fallback', () => {
    expect(getErrorMessage({ response: {} }, 'Oops')).toBe('Oops');
  });
});