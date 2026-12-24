import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import FormField from './FormField';

afterEach(cleanup);

describe('FormField', () => {
  it('shows the error instead of the hint', () => {
    render(<FormField label="Name" hint="Your full name" error="Too short" />);
    expect(screen.queryByText('Too short')).not.toBeNull();
    expect(screen.queryByText('Your full name')).toBeNull();
  });
});