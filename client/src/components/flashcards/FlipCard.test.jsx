import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import FlipCard from './FlipCard';

afterEach(cleanup);

describe('FlipCard', () => {
  it('calls onFlip when clicked', () => {
    const onFlip = vi.fn();
    render(<FlipCard card={{ front: 'Q', back: 'A' }} flipped={false} onFlip={onFlip} />);
    fireEvent.click(screen.getByRole('button'));
    expect(onFlip).toHaveBeenCalledTimes(1);
  });
});