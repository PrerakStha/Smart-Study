import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import StudyListPage from './StudyListPage';

vi.mock('../hooks/useDocuments', () => ({
  useDocuments: () => ({ documents: [], loading: false, error: '' }),
}));

describe('StudyListPage', () => {
  it('shows a message when there are no quizzes', () => {
    render(<MemoryRouter><StudyListPage kind="quiz" /></MemoryRouter>);
    expect(screen.getByText('No quizzes yet')).toBeTruthy();
  });
});
