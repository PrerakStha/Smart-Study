import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import AttemptHistoryPage from './AttemptHistoryPage';

vi.mock('../api/quizAttempts.api', () => ({ listQuizAttempts: async () => [] }));

describe('AttemptHistoryPage', () => {
  it('shows a message when there are no attempts', async () => {
    render(<MemoryRouter><AttemptHistoryPage /></MemoryRouter>);
    expect(await screen.findByText('No attempts yet')).toBeTruthy();
  });
});
