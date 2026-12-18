import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const auth = {
  user: { id: '1', name: 'Riwaj Shrestha', email: 'riwaj@college.edu.np', role: 'student' },
  updateProfile: vi.fn(),
  changePassword: vi.fn(),
};
vi.mock('../hooks/useAuth', () => ({ useAuth: () => auth }));

import ProfilePage from './ProfilePage';

const renderPage = () =>
  render(
    <MemoryRouter>
      <ProfilePage />
    </MemoryRouter>
  );

const apiError = (status, data) => Object.assign(new Error('request failed'), { response: { status, data } });

beforeEach(() => {
  auth.updateProfile.mockReset();
  auth.changePassword.mockReset();
});

describe('ProfilePage: details', () => {
  it('shows the account details, with email and role read-only', () => {
    renderPage();
    expect(screen.getByLabelText('Full name')).toHaveValue('Riwaj Shrestha');
    expect(screen.getByLabelText('Email')).toBeDisabled();
    expect(screen.getByLabelText('Email')).toHaveValue('riwaj@college.edu.np');
    expect(screen.getByLabelText('Role')).toBeDisabled();
    expect(screen.getByLabelText('Role')).toHaveValue('student');
  });

  it('keeps Save disabled until the name changes', async () => {
    const user = userEvent.setup();
    renderPage();
    const save = screen.getByRole('button', { name: 'Save changes' });
    expect(save).toBeDisabled();
    await user.type(screen.getByLabelText('Full name'), 'x');
    expect(save).toBeEnabled();
  });

  it('rejects a name that is too short and does not call the API', async () => {
    const user = userEvent.setup();
    renderPage();
    await user.clear(screen.getByLabelText('Full name'));
    await user.type(screen.getByLabelText('Full name'), 'A');
    await user.click(screen.getByRole('button', { name: 'Save changes' }));
    expect(screen.getByText('Name must be at least 2 characters')).toBeInTheDocument();
    expect(auth.updateProfile).not.toHaveBeenCalled();
  });

  it('saves the trimmed name and confirms', async () => {
    auth.updateProfile.mockResolvedValue({});
    const user = userEvent.setup();
    renderPage();
    await user.clear(screen.getByLabelText('Full name'));
    await user.type(screen.getByLabelText('Full name'), '  Rojan Koju  ');
    await user.click(screen.getByRole('button', { name: 'Save changes' }));
    await waitFor(() => expect(auth.updateProfile).toHaveBeenCalledWith({ name: 'Rojan Koju' }));
    expect(await screen.findByText('Profile updated')).toBeInTheDocument();
  });

  it('shows a server error message', async () => {
    auth.updateProfile.mockRejectedValue(apiError(500, { message: 'Something went wrong on our side' }));
    const user = userEvent.setup();
    renderPage();
    await user.type(screen.getByLabelText('Full name'), 'y');
    await user.click(screen.getByRole('button', { name: 'Save changes' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Something went wrong on our side');
  });
});

describe('ProfilePage: password', () => {
  const fill = async (user, { current = 'OldPass123', next = 'NewPass456', confirm = next } = {}) => {
    await user.type(screen.getByLabelText('Current password'), current);
    await user.type(screen.getByLabelText('New password'), next);
    await user.type(screen.getByLabelText('Confirm new password'), confirm);
    await user.click(screen.getByRole('button', { name: 'Update password' }));
  };

  it('requires the two new passwords to match', async () => {
    const user = userEvent.setup();
    renderPage();
    await fill(user, { confirm: 'Different789' });
    expect(screen.getByText('Passwords do not match')).toBeInTheDocument();
    expect(auth.changePassword).not.toHaveBeenCalled();
  });

  it('rejects a weak new password (no number)', async () => {
    const user = userEvent.setup();
    renderPage();
    await fill(user, { next: 'onlyletters' });
    expect(screen.getByText('Password must contain at least one number')).toBeInTheDocument();
    expect(auth.changePassword).not.toHaveBeenCalled();
  });

  it('rejects reusing the current password', async () => {
    const user = userEvent.setup();
    renderPage();
    await fill(user, { current: 'SamePass123', next: 'SamePass123' });
    expect(screen.getByText('New password must be different from the current one')).toBeInTheDocument();
    expect(auth.changePassword).not.toHaveBeenCalled();
  });

  it('sends only current + new password, then clears the fields', async () => {
    auth.changePassword.mockResolvedValue();
    const user = userEvent.setup();
    renderPage();
    await fill(user);
    await waitFor(() =>
      expect(auth.changePassword).toHaveBeenCalledWith({ currentPassword: 'OldPass123', newPassword: 'NewPass456' })
    );
    expect(await screen.findByText('Password updated')).toBeInTheDocument();
    expect(screen.getByLabelText('Current password')).toHaveValue('');
    expect(screen.getByLabelText('New password')).toHaveValue('');
  });

  it('shows "current password is incorrect" under the right field', async () => {
    auth.changePassword.mockRejectedValue(
      apiError(400, {
        message: 'Current password is incorrect',
        errors: [{ field: 'currentPassword', message: 'Current password is incorrect' }],
      })
    );
    const user = userEvent.setup();
    renderPage();
    await fill(user);
    expect(await screen.findByText('Current password is incorrect')).toBeInTheDocument();
    expect(screen.queryByText('Password updated')).not.toBeInTheDocument();
  });
});
