import { render, screen, waitFor, act } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../api/auth.api', () => ({
  loginUser: vi.fn(), registerUser: vi.fn(), getMe: vi.fn(), updateProfile: vi.fn(), changePassword: vi.fn(),
}));
vi.mock('../api/profile.api', () => ({ changeEmail: vi.fn(), deleteAccount: vi.fn(), getProfileStats: vi.fn() }));

import * as profileApi from '../api/profile.api';
import { TOKEN_KEY } from '../api/axios';
import { AuthProvider } from './AuthContext';
import { useAuth } from '../hooks/useAuth';

let ctx;
function Probe() {
  ctx = useAuth();
  return <p>{ctx.loading ? 'loading' : ctx.user ? ctx.user.email : 'signed out'}</p>;
}

beforeEach(() => {
  vi.clearAllMocks();
  localStorage.clear();
});

describe('AuthContext: account actions', () => {
  it('changeEmail updates the signed-in user everywhere', async () => {
    profileApi.changeEmail.mockResolvedValue({ id: '1', name: 'R', email: 'new@college.edu.np', role: 'student' });
    render(<AuthProvider><Probe /></AuthProvider>);
    await screen.findByText('signed out');

    await act(async () => { await ctx.changeEmail({ email: 'new@college.edu.np', currentPassword: 'x' }); });
    expect(profileApi.changeEmail).toHaveBeenCalledWith({ email: 'new@college.edu.np', currentPassword: 'x' });
    expect(screen.getByText('new@college.edu.np')).toBeInTheDocument();
  });

  it('a failed changeEmail leaves the user unchanged and passes the error on', async () => {
    profileApi.changeEmail.mockRejectedValue(new Error('nope'));
    render(<AuthProvider><Probe /></AuthProvider>);
    await screen.findByText('signed out');
    await act(async () => { await expect(ctx.changeEmail({})).rejects.toThrow('nope'); });
    expect(screen.getByText('signed out')).toBeInTheDocument();
  });

  it('deleteAccount ends the session: token removed, user cleared', async () => {
    profileApi.deleteAccount.mockResolvedValue();
    const { getMe } = await import('../api/auth.api');
    getMe.mockResolvedValue({ data: { data: { user: { id: '1', name: 'R', email: 'r@college.edu.np', role: 'student' } } } });
    localStorage.setItem(TOKEN_KEY, 'tok');

    render(<AuthProvider><Probe /></AuthProvider>);
    await screen.findByText('r@college.edu.np');

    await act(async () => { await ctx.deleteAccount({ password: 'secret123' }); });
    expect(profileApi.deleteAccount).toHaveBeenCalledWith({ password: 'secret123' });
    expect(localStorage.getItem(TOKEN_KEY)).toBeNull();
    await waitFor(() => expect(screen.getByText('signed out')).toBeInTheDocument());
  });

  it('a failed deleteAccount keeps the session', async () => {
    profileApi.deleteAccount.mockRejectedValue(new Error('wrong password'));
    const { getMe } = await import('../api/auth.api');
    getMe.mockResolvedValue({ data: { data: { user: { id: '1', name: 'R', email: 'r@college.edu.np', role: 'student' } } } });
    localStorage.setItem(TOKEN_KEY, 'tok');

    render(<AuthProvider><Probe /></AuthProvider>);
    await screen.findByText('r@college.edu.np');
    await act(async () => { await expect(ctx.deleteAccount({ password: 'x' })).rejects.toThrow(); });
    expect(localStorage.getItem(TOKEN_KEY)).toBe('tok');
    expect(screen.getByText('r@college.edu.np')).toBeInTheDocument();
  });
});
