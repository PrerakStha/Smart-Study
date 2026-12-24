import { describe, expect, it } from 'vitest';
import { validateProfile, validatePasswordChange } from './validators';

describe('validators', () => {
  it('rejects a short name', () => {
    expect(validateProfile({ name: ' a ' }).name).toBeDefined();
  });

  it('accepts a normal name', () => {
    expect(validateProfile({ name: 'Riwaj' })).toEqual({});
  });

  it('catches passwords that do not match', () => {
    const errors = validatePasswordChange({
      currentPassword: 'OldPass123',
      newPassword: 'NewPass123',
      confirmPassword: 'NewPass999',
    });
    expect(errors.confirmPassword).toBe('Passwords do not match');
  });
});