
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

import PageShell, {
  BackLink,
  LoadingBlock,
  ErrorBlock,
  EmptyBlock,
} from './PageShell';

describe('PageShell components', () => {
  it('renders its children inside main', () => {
    render(<PageShell><h1>Study Page</h1></PageShell>);

    expect(screen.getByRole('main')).toBeInTheDocument();
    expect(screen.getByText('Study Page')).toBeInTheDocument();
  });

  it('uses the default width class', () => {
    render(<PageShell>Content</PageShell>);

    expect(screen.getByRole('main')).toHaveClass('max-w-3xl');
  });

  it('accepts a custom width', () => {
    render(<PageShell width="max-w-5xl">Content</PageShell>);

    expect(screen.getByRole('main')).toHaveClass('max-w-5xl');
  });

  it('renders the default back link', () => {
    render(
      <MemoryRouter>
        <BackLink />
      </MemoryRouter>
    );

    expect(screen.getByRole('link', { name: /Back to workspace/i }))
      .toHaveAttribute('href', '/workspace');
  });

  it('accepts a custom back link destination and text', () => {
    render(
      <MemoryRouter>
        <BackLink to="/dashboard">Go Dashboard</BackLink>
      </MemoryRouter>
    );

    expect(screen.getByRole('link', { name: /Go Dashboard/i }))
      .toHaveAttribute('href', '/dashboard');
  });

  it('displays the loading message', () => {
    render(<LoadingBlock label="Loading summary..." />);

    expect(screen.getByRole('status')).toHaveTextContent('Loading summary...');
  });

  it('displays an error message and retry button', () => {
    const { getByRole } = render(
      <ErrorBlock message="Something went wrong" onRetry={() => {}} />
    );

    expect(getByRole('alert')).toHaveTextContent('Something went wrong');
    expect(getByRole('button', { name: 'Try again' })).toBeInTheDocument();
  });

  it('hides the retry button when no retry function exists', () => {
    render(<ErrorBlock message="Unable to load" />);

    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('renders the empty state title and text', () => {
    render(
      <EmptyBlock title="No documents" text="Upload a document first." />
    );

    expect(screen.getByRole('heading', { name: 'No documents' }))
      .toBeInTheDocument();
    expect(screen.getByText('Upload a document first.')).toBeInTheDocument();
  });
});
