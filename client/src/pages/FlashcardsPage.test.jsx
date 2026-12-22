import { render, screen, fireEvent, act, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../api/progress.api', () => ({
  getFlashcardDeck: vi.fn(),
  setFlashcardProgress: vi.fn(),
  resetFlashcardProgress: vi.fn(),
}));

import { getFlashcardDeck, setFlashcardProgress, resetFlashcardProgress } from '../api/progress.api';
import FlashcardsPage from './FlashcardsPage';

const card = (n, status = 'new') => ({ id: `c${n}`, front: `Front ${n}`, back: `Back ${n}`, status });
const deckOf = (cards) => ({ document: { id: 'd1', fileName: 'Databases.pdf' }, cards, counts: {} });

const mount = () =>
  render(
    <MemoryRouter initialEntries={['/documents/d1/flashcards']}>
      <Routes>
        <Route path="/documents/:id/flashcards" element={<FlashcardsPage />} />
      </Routes>
    </MemoryRouter>
  );

const btn = (name) => screen.getByRole('button', { name });
const click = (el) => fireEvent.click(el);

beforeEach(() => {
  getFlashcardDeck.mockReset();
  setFlashcardProgress.mockReset().mockResolvedValue({});
  resetFlashcardProgress.mockReset().mockResolvedValue({ cleared: 2 });
});
afterEach(() => vi.useRealTimers());

describe('FlashcardsPage with saved progress', () => {
  it('loads the deck for this document and starts from what was saved', async () => {
    getFlashcardDeck.mockResolvedValue(deckOf([card(1, 'mastered'), card(2, 'learning'), card(3)]));
    mount();
    expect(await screen.findByText(/Flashcard 1 of 3/)).toBeInTheDocument();
    expect(getFlashcardDeck).toHaveBeenCalledWith('d1');
    expect(screen.getByText('1 got it')).toBeInTheDocument();
    expect(screen.getByText('1 still learning')).toBeInTheDocument();
  });

  it('saves "Got it" as mastered and "Still learning" as learning, on the right card', async () => {
    getFlashcardDeck.mockResolvedValue(deckOf([card(1), card(2), card(3)]));
    mount();
    await screen.findByText(/Flashcard 1 of 3/);

    click(btn(/Got it/));
    expect(setFlashcardProgress).toHaveBeenLastCalledWith('c1', 'mastered');
    click(btn(/Still learning/));
    expect(setFlashcardProgress).toHaveBeenLastCalledWith('c2', 'learning');
    expect(screen.getByText(/Flashcard 3 of 3/)).toBeInTheDocument();
    expect(screen.getByText('1 got it')).toBeInTheDocument();
    expect(screen.getByText('1 still learning')).toBeInTheDocument();
  });

  it('keeps going, with a warning, if a save fails', async () => {
    setFlashcardProgress.mockRejectedValue(new Error('offline'));
    getFlashcardDeck.mockResolvedValue(deckOf([card(1), card(2)]));
    mount();
    await screen.findByText(/Flashcard 1 of 2/);

    click(btn(/Got it/));
    expect(await screen.findByRole('alert')).toHaveTextContent('couldn’t save your last answer');
    expect(screen.getByText(/Flashcard 2 of 2/)).toBeInTheDocument(); // the deck was not blocked
  });

  it('the warning goes away once a later save succeeds', async () => {
    setFlashcardProgress.mockRejectedValueOnce(new Error('offline')).mockResolvedValue({});
    getFlashcardDeck.mockResolvedValue(deckOf([card(1), card(2), card(3)]));
    mount();
    await screen.findByText(/Flashcard 1 of 3/);
    click(btn(/Got it/));
    await screen.findByRole('alert');
    click(btn(/Got it/));
    await waitFor(() => expect(screen.queryByRole('alert')).not.toBeInTheDocument());
  });

  it('finishing shows the totals including cards saved earlier; review keeps only the hard ones', async () => {
    getFlashcardDeck.mockResolvedValue(deckOf([card(1, 'mastered'), card(2), card(3)]));
    mount();
    await screen.findByText(/Flashcard 1 of 3/);

    click(btn(/Got it/));          // c1 again
    click(btn(/Still learning/));  // c2
    click(btn(/Got it/));          // c3
    expect(screen.getByText('Deck complete')).toBeInTheDocument();
    expect(screen.getByText('2').nextSibling).toHaveTextContent('Got it');
    expect(screen.getByText('1').nextSibling).toHaveTextContent('Still learning');

    click(btn(/Review the 1/));
    expect(screen.getByText(/Flashcard 1 of 1/)).toBeInTheDocument();
    expect(screen.getByText('Front 2')).toBeInTheDocument();
  });

  it('"Start over" goes back to card 1 but keeps the saved marks', async () => {
    getFlashcardDeck.mockResolvedValue(deckOf([card(1), card(2)]));
    mount();
    await screen.findByText(/Flashcard 1 of 2/);
    click(btn(/Got it/));
    click(btn(/Got it/));
    click(btn('Start over'));
    expect(screen.getByText(/Flashcard 1 of 2/)).toBeInTheDocument();
    expect(screen.getByText('2 got it')).toBeInTheDocument();
  });

  it('resetting needs a confirmation, then clears the saved progress on the server and the deck', async () => {
    getFlashcardDeck.mockResolvedValue(deckOf([card(1, 'mastered'), card(2, 'learning')]));
    mount();
    await screen.findByText(/Flashcard 1 of 2/);
    expect(screen.getByText('1 got it')).toBeInTheDocument();

    click(btn('Reset saved progress'));
    expect(resetFlashcardProgress).not.toHaveBeenCalled(); // one click is not enough
    click(btn('Yes, reset'));

    await waitFor(() => expect(resetFlashcardProgress).toHaveBeenCalledWith('d1'));
    expect(await screen.findByText('0 got it')).toBeInTheDocument();
    expect(screen.getByText('0 still learning')).toBeInTheDocument();
    expect(screen.getByText(/Flashcard 1 of 2/)).toBeInTheDocument();
  });

  it('cancelling the reset does nothing', async () => {
    getFlashcardDeck.mockResolvedValue(deckOf([card(1, 'mastered')]));
    mount();
    await screen.findByText(/Flashcard 1 of 1/);
    click(btn('Reset saved progress'));
    click(btn('Cancel'));
    expect(resetFlashcardProgress).not.toHaveBeenCalled();
    expect(screen.getByText('1 got it')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Reset saved progress' })).toBeInTheDocument();
  });

  it('a failed reset keeps the marks and says so', async () => {
    resetFlashcardProgress.mockRejectedValue(new Error('x'));
    getFlashcardDeck.mockResolvedValue(deckOf([card(1, 'mastered')]));
    mount();
    await screen.findByText(/Flashcard 1 of 1/);
    click(btn('Reset saved progress'));
    click(btn('Yes, reset'));
    expect(await screen.findByRole('alert')).toHaveTextContent('couldn’t reset');
    expect(screen.getByText('1 got it')).toBeInTheDocument();
  });

  it('marking a flipped card waits for it to turn back (no answer spoiler on the next card)', async () => {
    getFlashcardDeck.mockResolvedValue(deckOf([card(1), card(2)]));
    mount();
    await screen.findByText(/Flashcard 1 of 2/);

    vi.useFakeTimers();
    click(screen.getByRole('button', { name: /Showing the question/ }));
    click(btn(/Got it/));
    expect(screen.getByText(/Flashcard 1 of 2/)).toBeInTheDocument();
    act(() => { vi.advanceTimersByTime(260); });
    expect(screen.getByText(/Flashcard 2 of 2/)).toBeInTheDocument();
  });

  it('shows the server message when the deck cannot be loaded, and an empty state for no cards', async () => {
    getFlashcardDeck.mockRejectedValueOnce({ response: { data: { message: 'Document not found' } } });
    mount();
    expect(await screen.findByRole('alert')).toHaveTextContent('Document not found');
  });

  it('empty deck', async () => {
    getFlashcardDeck.mockResolvedValue(deckOf([]));
    mount();
    expect(await screen.findByText('No flashcards for this document')).toBeInTheDocument();
  });
});
