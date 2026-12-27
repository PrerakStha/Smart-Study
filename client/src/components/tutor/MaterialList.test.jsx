import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import MaterialList from './MaterialList';

describe('MaterialList', () => {
  it('shows a message when there is no material', () => {
    render(<MaterialList materials={[]} />);
    expect(screen.getByText(/Nothing here yet/)).toBeTruthy();
  });
});
