import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import AttemptReviewPage from './AttemptReviewPage';

vi.mock('../api/quizAttempts.api', () => ({
  getQuizAttempt: async () => {
    throw { response: { data: { message: 'Attempt not found' } } };
  },
}));

describe('AttemptReviewPage', () => {
  it('shows the server error', async () => {
    render(<MemoryRouter><AttemptReviewPage /></MemoryRouter>);
    expect(await screen.findByText('Attempt not found')).toBeTruthy();
  });
});
