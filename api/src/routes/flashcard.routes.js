import { Router } from 'express';
import { protect } from '../middleware/auth.middleware.js';
import { getFlashcardDeck, setFlashcardProgress } from '../controllers/flashcard.controller.js';

const router = Router();

router.use(protect); // every flashcard route needs a login

router.get('/:documentId', getFlashcardDeck);
router.put('/:flashcardId/progress', setFlashcardProgress);

export default router;