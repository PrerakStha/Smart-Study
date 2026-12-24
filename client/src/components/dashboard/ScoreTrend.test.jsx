import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import ScoreTrend from './ScoreTrend';

afterEach(cleanup);

describe('ScoreTrend', () => {
  it('shows a message when there are no quizzes', () => {
    render(<ScoreTrend attempts={[]} />);
    expect(screen.queryByText(/Take a quiz/)).not.toBeNull();
  });
});