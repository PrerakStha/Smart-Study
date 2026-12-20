import { Router } from 'express';
import { protect } from '../middleware/auth.middleware.js';
import { getStudyStreak, resetFlashcardProgress } from '../controllers/progress.controller.js';

const router = Router();

router.use(protect);

router.get('/streak', getStudyStreak);
router.delete('/flashcards/:documentId', resetFlashcardProgress);

export default router;