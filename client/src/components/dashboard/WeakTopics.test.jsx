import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import WeakTopics from './WeakTopics';

afterEach(cleanup);

describe('WeakTopics', () => {
  it('shows how often a topic was wrong', () => {
    render(
      <MemoryRouter>
        <WeakTopics topics={[{ topic: 'Joins', accuracy: 40 }]} hasAttempts />
      </MemoryRouter>
    );
    expect(screen.queryByText('60% wrong')).not.toBeNull();
  });
});