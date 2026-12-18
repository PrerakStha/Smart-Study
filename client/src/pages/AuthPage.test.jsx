
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom/vitest';
import { MemoryRouter } from 'react-router-dom';
import AuthPage from './AuthPage';

// ---- Mocks -----------------------------------------------------------------

const mockLogin = vi.fn();
const mockRegister = vi.fn();
const mockNavigate = vi.fn();

vi.mock('../hooks/useAuth', () => ({
  useAuth: () => ({
    login: mockLogin,
    register: mockRegister,
  }),
}));

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');

  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

// ---- Helpers ---------------------------------------------------------------

const renderPage = (entry = '/auth') =>
  render(
    <MemoryRouter initialEntries={[entry]}>
      <AuthPage />
    </MemoryRouter>
  );

const field = (name) =>
  document.querySelector(`[name="${name}"]`);

const type = async (user, name, value) => {
  await user.clear(field(name));
  await user.type(field(name), value);
};

const goToRegister = async (user) =>
  user.click(screen.getByRole('button', { name: 'Register' }));

const fillRegister = async (user, overrides = {}) => {
  const values = {
    name: 'Asha Sharma',
    email: 'asha@college.edu.np',
    password: 'secret123',
    confirmPassword: 'secret123',
    ...overrides,
  };

  await type(user, 'name', values.name);
  await type(user, 'email', values.email);
  await type(user, 'password', values.password);
  await type(user, 'confirmPassword', values.confirmPassword);
};

beforeEach(() => {
  vi.clearAllMocks();

  mockLogin.mockResolvedValue({});
  mockRegister.mockResolvedValue({});
});

// ---- Rendering and mode switching -----------------------------------------

describe('AuthPage – rendering & mode switching', () => {
  it('shows the login form by default', () => {
    renderPage();

    expect(
      screen.getByRole('heading', { name: 'Welcome back' })
    ).toBeInTheDocument();

    expect(
      screen.getByRole('button', { name: 'Sign in' })
    ).toBeInTheDocument();

    expect(field('name')).not.toBeInTheDocument();
    expect(field('confirmPassword')).not.toBeInTheDocument();
    expect(field('email')).toBeInTheDocument();
    expect(field('password')).toBeInTheDocument();
    expect(field('role')).toHaveValue('student');
  });

  it('switches to register mode via the tab', async () => {
    const user = userEvent.setup();
    renderPage();

    await goToRegister(user);

    expect(
      screen.getByRole('heading', { name: 'Create your account' })
    ).toBeInTheDocument();

    expect(field('name')).toBeInTheDocument();
    expect(field('confirmPassword')).toBeInTheDocument();

    expect(
      screen.getByRole('button', { name: 'Create account' })
    ).toBeInTheDocument();
  });

  it('switches modes via the bottom link', async () => {
    const user = userEvent.setup();
    renderPage();

    await user.click(
      screen.getByRole('button', { name: 'Create an account' })
    );

    expect(
      screen.getByRole('heading', { name: 'Create your account' })
    ).toBeInTheDocument();

    await user.click(
      screen.getByRole('button', { name: 'Sign in' })
    );

    expect(
      screen.getByRole('heading', { name: 'Welcome back' })
    ).toBeInTheDocument();
  });

  it('clears passwords, errors and server error on mode switch but keeps email', async () => {
    const user = userEvent.setup();
    renderPage();

    await type(user, 'email', 'bad-email');
    await type(user, 'password', 'abc');

    await user.click(
      screen.getByRole('button', { name: 'Sign in' })
    );

    expect(
      screen.getByText('Enter a valid email address')
    ).toBeInTheDocument();

    await goToRegister(user);

    expect(
      screen.queryByText('Enter a valid email address')
    ).not.toBeInTheDocument();

    expect(field('email')).toHaveValue('bad-email');
    expect(field('password')).toHaveValue('');
    expect(field('confirmPassword')).toHaveValue('');
  });

  it('lets the user pick the teacher role', async () => {
    const user = userEvent.setup();
    renderPage();

    await user.selectOptions(
      screen.getByRole('combobox'),
      'teacher'
    );

    expect(field('role')).toHaveValue('teacher');
  });
});

// ---- Login validation ------------------------------------------------------

describe('AuthPage – login validation', () => {
  it('shows errors and does not call login for empty fields', async () => {
    const user = userEvent.setup();
    renderPage();

    await user.click(
      screen.getByRole('button', { name: 'Sign in' })
    );

    expect(
      screen.getByText('Email is required')
    ).toBeInTheDocument();

    expect(
      screen.getByText('Password is required')
    ).toBeInTheDocument();

    expect(mockLogin).not.toHaveBeenCalled();
  });

  it('rejects malformed emails', async () => {
    const user = userEvent.setup();
    renderPage();

    await type(user, 'email', 'not-an-email');
    await type(user, 'password', 'whatever');

    await user.click(
      screen.getByRole('button', { name: 'Sign in' })
    );

    expect(
      screen.getByText('Enter a valid email address')
    ).toBeInTheDocument();

    expect(mockLogin).not.toHaveBeenCalled();
  });

  it('does not apply register password rules on login', async () => {
    const user = userEvent.setup();
    renderPage();

    await type(user, 'email', 'a@b.com');
    await type(user, 'password', 'x');

    await user.click(
      screen.getByRole('button', { name: 'Sign in' })
    );

    await waitFor(() => {
      expect(mockLogin).toHaveBeenCalledTimes(1);
    });
  });

  it('clears a field error as soon as the user edits that field', async () => {
    const user = userEvent.setup();
    renderPage();

    await user.click(
      screen.getByRole('button', { name: 'Sign in' })
    );

    expect(
      screen.getByText('Password is required')
    ).toBeInTheDocument();

    await user.type(field('password'), 'a');

    expect(
      screen.queryByText('Password is required')
    ).not.toBeInTheDocument();

    expect(
      screen.getByText('Email is required')
    ).toBeInTheDocument();
  });
});

// ---- Register validation ---------------------------------------------------

describe('AuthPage – register validation', () => {
  it('requires a name of at least 2 characters after trimming', async () => {
    const user = userEvent.setup();
    renderPage();

    await goToRegister(user);
    await fillRegister(user, { name: ' A ' });

    await user.click(
      screen.getByRole('button', { name: 'Create account' })
    );

    expect(
      screen.getByText('Name must be at least 2 characters')
    ).toBeInTheDocument();

    expect(mockRegister).not.toHaveBeenCalled();
  });

  it.each([
    ['short1', 'Password must be at least 8 characters'],
    ['12345678', 'Password must contain a letter'],
    ['abcdefgh', 'Password must contain a number'],
  ])('rejects password "%s"', async (password, message) => {
    const user = userEvent.setup();
    renderPage();

    await goToRegister(user);

    await fillRegister(user, {
      password,
      confirmPassword: password,
    });

    await user.click(
      screen.getByRole('button', { name: 'Create account' })
    );

    expect(screen.getByText(message)).toBeInTheDocument();
    expect(mockRegister).not.toHaveBeenCalled();
  });

  it('rejects mismatched confirmation password', async () => {
    const user = userEvent.setup();
    renderPage();

    await goToRegister(user);

    await fillRegister(user, {
      confirmPassword: 'different1',
    });

    await user.click(
      screen.getByRole('button', { name: 'Create account' })
    );

    expect(
      screen.getByText('Passwords do not match')
    ).toBeInTheDocument();

    expect(mockRegister).not.toHaveBeenCalled();
  });
});

// ---- Submission ------------------------------------------------------------

describe('AuthPage – submission', () => {
  it('logs in with trimmed email, password and role, then navigates to /workspace', async () => {
    const user = userEvent.setup();
    renderPage();

    await type(user, 'email', '  asha@college.edu.np  ');
    await type(user, 'password', 'secret123');

    await user.selectOptions(
      screen.getByRole('combobox'),
      'teacher'
    );

    await user.click(
      screen.getByRole('button', { name: 'Sign in' })
    );

    await waitFor(() => {
      expect(mockLogin).toHaveBeenCalledWith({
        email: 'asha@college.edu.np',
        password: 'secret123',
        role: 'teacher',
      });
    });

    expect(mockNavigate).toHaveBeenCalledWith(
      '/workspace',
      { replace: true }
    );
  });

  it('redirects back to the originally requested route', async () => {
    const user = userEvent.setup();

    render(
      <MemoryRouter
        initialEntries={[
          {
            pathname: '/auth',
            state: {
              from: { pathname: '/quizzes' },
            },
          },
        ]}
      >
        <AuthPage />
      </MemoryRouter>
    );

    await type(user, 'email', 'a@b.com');
    await type(user, 'password', 'pw');

    await user.click(
      screen.getByRole('button', { name: 'Sign in' })
    );

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith(
        '/quizzes',
        { replace: true }
      );
    });
  });

  it('registers with a trimmed payload and navigates', async () => {
    const user = userEvent.setup();
    renderPage();

    await goToRegister(user);

    await fillRegister(user, {
      name: '  Asha Sharma  ',
      email: ' asha@college.edu.np ',
    });

    await user.click(
      screen.getByRole('button', { name: 'Create account' })
    );

    await waitFor(() => {
      expect(mockRegister).toHaveBeenCalledWith({
        name: 'Asha Sharma',
        email: 'asha@college.edu.np',
        password: 'secret123',
        confirmPassword: 'secret123',
        role: 'student',
      });
    });

    expect(mockLogin).not.toHaveBeenCalled();

    expect(mockNavigate).toHaveBeenCalledWith(
      '/workspace',
      { replace: true }
    );
  });

  it('shows a loading state and disables the button while submitting', async () => {
    const user = userEvent.setup();

    mockLogin.mockImplementation(() => new Promise(() => {}));

    renderPage();

    await type(user, 'email', 'a@b.com');
    await type(user, 'password', 'pw');

    await user.click(
      screen.getByRole('button', { name: 'Sign in' })
    );

    const button = await screen.findByRole('button', {
      name: /please wait/i,
    });

    expect(button).toBeDisabled();
    expect(mockNavigate).not.toHaveBeenCalled();
  });
});

// ---- Error handling --------------------------------------------------------

describe('AuthPage – error handling', () => {
  const fillLogin = async (user) => {
    await type(user, 'email', 'a@b.com');
    await type(user, 'password', 'pw');

    await user.click(
      screen.getByRole('button', { name: 'Sign in' })
    );
  };

  it('maps backend validation errors under the matching inputs', async () => {
    const user = userEvent.setup();

    mockLogin.mockRejectedValue({
      response: {
        data: {
          errors: [
            { field: 'email', message: 'Email not registered' },
            { field: 'password', message: 'Incorrect password' },
          ],
        },
      },
    });

    renderPage();
    await fillLogin(user);

    expect(
      await screen.findByText('Email not registered')
    ).toBeInTheDocument();

    expect(
      screen.getByText('Incorrect password')
    ).toBeInTheDocument();

    expect(mockNavigate).not.toHaveBeenCalled();
  });

  it('shows the server message in an alert', async () => {
    const user = userEvent.setup();

    mockLogin.mockRejectedValue({
      response: {
        data: {
          message: 'Invalid credentials',
        },
      },
    });

    renderPage();
    await fillLogin(user);

    expect(
      await screen.findByRole('alert')
    ).toHaveTextContent('Invalid credentials');

    expect(mockNavigate).not.toHaveBeenCalled();
  });

  it('shows a fallback message when the server is unreachable', async () => {
    const user = userEvent.setup();

    mockLogin.mockRejectedValue(new Error('Network Error'));

    renderPage();
    await fillLogin(user);

    expect(
      await screen.findByRole('alert')
    ).toHaveTextContent(
      'Cannot reach the server. Is the backend running?'
    );
  });

  it('re-enables the button after a failure and clears the alert on retry', async () => {
    const user = userEvent.setup();

    mockLogin
      .mockRejectedValueOnce({
        response: {
          data: {
            message: 'Invalid credentials',
          },
        },
      })
      .mockResolvedValueOnce({});

    renderPage();
    await fillLogin(user);

    expect(
      await screen.findByRole('alert')
    ).toBeInTheDocument();

    expect(
      screen.getByRole('button', { name: 'Sign in' })
    ).toBeEnabled();

    await user.click(
      screen.getByRole('button', { name: 'Sign in' })
    );

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledTimes(1);
    });

    expect(
      screen.queryByRole('alert')
    ).not.toBeInTheDocument();
  });
});
