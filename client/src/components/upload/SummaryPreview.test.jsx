import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import SummaryPreview from './SummaryPreview';

afterEach(cleanup);

describe('SummaryPreview', () => {
  it('shows a message when there is no summary', () => {
    render(<SummaryPreview />);
    expect(screen.queryByText(/will appear here/)).not.toBeNull();
  });
});