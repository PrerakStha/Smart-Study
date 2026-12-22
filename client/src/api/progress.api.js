import api from './axios';
import * as mock from './documents.mock';

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true';

// GET /progress/streak -> { data: { streak } }
export async function getStudyStreak() {
  const res = await api.get('/progress/streak');
  return res.data.data.streak;
}

// GET /flashcards/:documentId
// -> { document: { id, fileName }, cards: [{ id, front, back, status: 'new' | 'learning' | 'mastered' }],
//      counts: { total, mastered, learning, unreviewed } }
export async function getFlashcardDeck(documentId) {
  if (USE_MOCK) return mock.getDeck(documentId);
  const res = await api.get(`/flashcards/${documentId}`);
  return res.data.data;
}

// PUT /flashcards/:flashcardId/progress  { status: 'mastered' | 'learning' }  -> { flashcardId, status, counts }
export async function setFlashcardProgress(flashcardId, status) {
  if (USE_MOCK) return mock.setProgress(flashcardId, status);
  const res = await api.put(`/flashcards/${flashcardId}/progress`, { status });
  return res.data.data;
}

// DELETE /progress/flashcards/:documentId -> { data: { cleared } }
export async function resetFlashcardProgress(documentId) {
  if (USE_MOCK) return mock.resetProgress(documentId);
  const res = await api.delete(`/progress/flashcards/${documentId}`);
  return res.data.data;
}
