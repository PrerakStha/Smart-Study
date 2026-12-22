import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const auth = {
  user: { id: '1', name: 'Riwaj Shrestha', email: 'riwaj@college.edu.np', role: 'student' },
  changeEmail: vi.fn(),
  deleteAccount: vi.fn(),
};
vi.mock('../../hooks/useAuth', () => ({ useAuth: () => auth }));
vi.mock('../../api/profile.api', () => ({ getProfileStats: vi.fn() }));

import { getProfileStats } from '../../api/profile.api';
import ProfileStats from './ProfileStats';
import EmailForm from './EmailForm';
import DeleteAccount from './DeleteAccount';

const apiError = (status, data) => Object.assign(new Error('failed'), { response: { status, data } });

beforeEach(() => {
  auth.changeEmail.mockReset();
  auth.deleteAccount.mockReset();
  getProfileStats.mockReset();
});

describe('ProfileStats', () => {
  const stats = {
    memberSince: '2026-11-20T00:00:00.000Z',
    documents: 5,
    readyDocuments: 4,
    quizzesTaken: 7,
    averageScore: 72,
    bestScore: 90,
    flashcards: { total: 30, mastered: 18, learning: 4, percentMastered: 60 },
    weakTopics: [{ topic: 'Normalization', total: 8, correct: 3, accuracy: 38 }],
  };

  it('shows the account activity', async () => {
    getProfileStats.mockResolvedValue(stats);
    render(<ProfileStats />);
    expect(await screen.findByText('Quizzes taken')).toBeInTheDocument();
    expect(screen.getByText('4 ready')).toBeInTheDocument();
    expect(screen.getByText('72%')).toBeInTheDocument();
    expect(screen.getByText('90%')).toBeInTheDocument();
    expect(screen.getByText('18/30')).toBeInTheDocument();
    expect(screen.getByText('60% of your cards')).toBeInTheDocument();
    expect(screen.getByText('Normalization · 62% wrong')).toBeInTheDocument();
  });

  it('new account: dashes instead of misleading zeros, no weak-topics block', async () => {
    getProfileStats.mockResolvedValue({ ...stats, quizzesTaken: 0, averageScore: 0, bestScore: 0, weakTopics: [], memberSince: null });
    render(<ProfileStats />);
    await screen.findByText('Quizzes taken');
    expect(screen.getAllByText('–')).toHaveLength(3); // member since, average, best
    expect(screen.queryByText('Topics to work on')).not.toBeInTheDocument();
  });

  it('shows an error with retry', async () => {
    getProfileStats.mockRejectedValueOnce({ response: { data: { message: 'Boom' } } }).mockResolvedValueOnce(stats);
    const user = userEvent.setup();
    render(<ProfileStats />);
    expect(await screen.findByRole('alert')).toHaveTextContent('Boom');
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByText('Quizzes taken')).toBeInTheDocument();
  });
});

describe('EmailForm', () => {
  const fill = async (user, email, password) => {
    if (email) await user.type(screen.getByLabelText('New email'), email);
    if (password) await user.type(screen.getByLabelText('Current password'), password);
    await user.click(screen.getByRole('button', { name: 'Update email' }));
  };

  it('rejects an invalid email, the same email, and a missing password without calling the API', async () => {
    const user = userEvent.setup();
    render(<EmailForm />);

    await fill(user, 'not-an-email', 'secret123');
    expect(screen.getByText('Enter a valid email address')).toBeInTheDocument();

    await user.clear(screen.getByLabelText('New email'));
    await user.type(screen.getByLabelText('New email'), 'RIWAJ@college.edu.np');
    await user.click(screen.getByRole('button', { name: 'Update email' }));
    expect(screen.getByText('That is already your email')).toBeInTheDocument();

    await user.clear(screen.getByLabelText('New email'));
    await user.clear(screen.getByLabelText('Current password'));
    await user.type(screen.getByLabelText('New email'), 'new@college.edu.np');
    await user.click(screen.getByRole('button', { name: 'Update email' }));
    expect(screen.getByText('Enter your current password')).toBeInTheDocument();

    expect(auth.changeEmail).not.toHaveBeenCalled();
  });

  it('sends the trimmed email with the password, then clears the form', async () => {
    auth.changeEmail.mockResolvedValue({});
    const user = userEvent.setup();
    render(<EmailForm />);
    await fill(user, '  new@college.edu.np  ', 'secret123');

    await waitFor(() =>
      expect(auth.changeEmail).toHaveBeenCalledWith({ email: 'new@college.edu.np', currentPassword: 'secret123' })
    );
    expect(await screen.findByText('Email updated')).toBeInTheDocument();
    expect(screen.getByLabelText('New email')).toHaveValue('');
    expect(screen.getByLabelText('Current password')).toHaveValue('');
  });

  it('shows "already in use" under the email field', async () => {
    auth.changeEmail.mockRejectedValue(
      apiError(409, { message: 'That email is already in use', errors: [{ field: 'email', message: 'That email is already in use' }] })
    );
    const user = userEvent.setup();
    render(<EmailForm />);
    await fill(user, 'taken@college.edu.np', 'secret123');
    expect(await screen.findByText('That email is already in use')).toBeInTheDocument();
    expect(screen.queryByText('Email updated')).not.toBeInTheDocument();
  });

  it('shows a wrong password under the password field', async () => {
    auth.changeEmail.mockRejectedValue(
      apiError(400, { message: 'Current password is incorrect', errors: [{ field: 'currentPassword', message: 'Current password is incorrect' }] })
    );
    const user = userEvent.setup();
    render(<EmailForm />);
    await fill(user, 'new@college.edu.np', 'wrongpass1');
    expect(await screen.findByText('Current password is incorrect')).toBeInTheDocument();
  });

  it('shows a generic server error', async () => {
    auth.changeEmail.mockRejectedValue(apiError(500, { message: 'Something went wrong on our side' }));
    const user = userEvent.setup();
    render(<EmailForm />);
    await fill(user, 'new@college.edu.np', 'secret123');
    expect(await screen.findByRole('alert')).toHaveTextContent('Something went wrong on our side');
  });
});

describe('DeleteAccount', () => {
  it('starts closed: only a button, nothing is sent', () => {
    render(<DeleteAccount />);
    expect(screen.getByRole('button', { name: 'Delete my account' })).toBeInTheDocument();
    expect(screen.queryByLabelText('Confirm with your password')).not.toBeInTheDocument();
  });

  it('needs the password; cancel closes it again', async () => {
    const user = userEvent.setup();
    render(<DeleteAccount />);
    await user.click(screen.getByRole('button', { name: 'Delete my account' }));
    await user.click(screen.getByRole('button', { name: 'Delete permanently' }));
    expect(screen.getByText('Enter your password to confirm')).toBeInTheDocument();
    expect(auth.deleteAccount).not.toHaveBeenCalled();

    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(screen.queryByLabelText('Confirm with your password')).not.toBeInTheDocument();
  });

  it('deletes with the password', async () => {
    auth.deleteAccount.mockResolvedValue();
    const user = userEvent.setup();
    render(<DeleteAccount />);
    await user.click(screen.getByRole('button', { name: 'Delete my account' }));
    await user.type(screen.getByLabelText('Confirm with your password'), 'secret123');
    await user.click(screen.getByRole('button', { name: 'Delete permanently' }));
    await waitFor(() => expect(auth.deleteAccount).toHaveBeenCalledWith({ password: 'secret123' }));
  });

  it('a wrong password shows the error inline and the account stays', async () => {
    auth.deleteAccount.mockRejectedValue(
      apiError(400, { message: 'Current password is incorrect', errors: [{ field: 'password', message: 'Current password is incorrect' }] })
    );
    const user = userEvent.setup();
    render(<DeleteAccount />);
    await user.click(screen.getByRole('button', { name: 'Delete my account' }));
    await user.type(screen.getByLabelText('Confirm with your password'), 'nope-nope1');
    await user.click(screen.getByRole('button', { name: 'Delete permanently' }));
    expect(await screen.findByText('Current password is incorrect')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Delete permanently' })).toBeEnabled(); // can try again
  });
});
