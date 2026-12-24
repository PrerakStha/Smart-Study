import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Navbar from './Navbar';

vi.mock('../../hooks/useAuth', () => ({
  useAuth: () => ({ user: { name: 'Test User' }, logout: vi.fn() }),
}));

afterEach(cleanup);

describe('Navbar', () => {
  it('opens the account menu', () => {
    render(<MemoryRouter><Navbar /></MemoryRouter>);
    fireEvent.click(screen.getByRole('button', { name: 'Account menu' }));
    expect(screen.queryByText('Log out')).not.toBeNull();
  });
});