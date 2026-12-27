import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import SummaryPage from './SummaryPage';

vi.mock('../hooks/useMaterial', () => ({
  useMaterial: () => ({ loading: false, error: 'Document not found' }),
}));

describe('SummaryPage', () => {
  it('shows the error message', () => {
    render(<MemoryRouter><SummaryPage /></MemoryRouter>);
    expect(screen.getByText('Document not found')).toBeTruthy();
  });
});
