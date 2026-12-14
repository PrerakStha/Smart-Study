
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import ProgressBar from './ProgressBar';

describe('ProgressBar', () => {
  it('renders with the default label', () => {
    render(<ProgressBar value={50} max={100} />);

    expect(screen.getByRole('progressbar', { name: 'Progress' }))
      .toBeInTheDocument();
  });

  it('calculates the percentage correctly', () => {
    render(<ProgressBar value={50} max={100} />);

    expect(screen.getByRole('progressbar'))
      .toHaveAttribute('aria-valuenow', '50');
  });

  it('accepts a custom label', () => {
    render(<ProgressBar value={25} max={100} label="Quiz progress" />);

    expect(screen.getByRole('progressbar', { name: 'Quiz progress' }))
      .toBeInTheDocument();
  });

  it('does not exceed 100 percent', () => {
    render(<ProgressBar value={150} max={100} />);

    expect(screen.getByRole('progressbar'))
      .toHaveAttribute('aria-valuenow', '100');
  });

  it('does not go below 0 percent', () => {
    render(<ProgressBar value={-10} max={100} />);

    expect(screen.getByRole('progressbar'))
      .toHaveAttribute('aria-valuenow', '0');
  });

  it('returns 0 when maximum is zero', () => {
    render(<ProgressBar value={50} max={0} />);

    expect(screen.getByRole('progressbar'))
      .toHaveAttribute('aria-valuenow', '0');
  });

  it('rounds percentage to the nearest integer', () => {
    render(<ProgressBar value={1} max={3} />);

    expect(screen.getByRole('progressbar'))
      .toHaveAttribute('aria-valuenow', '33');
  });
});
