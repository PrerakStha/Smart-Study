import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import GenerationOptions from './GenerationOptions';

afterEach(cleanup);

describe('GenerationOptions', () => {
  it('turns an option on when clicked', () => {
    const onChange = vi.fn();
    render(<GenerationOptions value={{ quiz: false }} onChange={onChange} />);
    fireEvent.click(screen.getByRole('checkbox', { name: 'Quiz' }));
    expect(onChange).toHaveBeenCalledWith({ quiz: true });
  });
});