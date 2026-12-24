import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import AttemptReview from './AttemptReview';

afterEach(cleanup);

describe('AttemptReview', () => {
  it('shows a message when there is nothing to review', () => {
    render(<AttemptReview items={[]} />);
    expect(screen.queryByText('Nothing to show here.')).not.toBeNull();
  });
});