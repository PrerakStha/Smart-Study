import { getFlashcardDeck } from '../api/progress.api';
import { useRequest } from './useRequest';

// The deck for one document, with this user's saved status on every card
export function useFlashcardDeck(documentId) {
  return useRequest(() => getFlashcardDeck(documentId), [documentId]);
}
