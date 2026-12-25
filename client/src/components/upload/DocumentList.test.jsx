import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import DocumentList from './DocumentList';

afterEach(cleanup);

describe('DocumentList', () => {
  it('shows a message when there are no documents', () => {
    render(<DocumentList documents={[]} />);
    expect(screen.queryByText(/No documents yet/)).not.toBeNull();
  });
});