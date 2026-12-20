import { Router } from 'express';
import { protect } from '../middleware/auth.middleware.js';
import {
  submitQuizAttempt,
  listQuizAttempts,
  getQuizAttempt,
} from '../controllers/quizAttempt.controller.js';

const router = Router();

router.use(protect);

router.post('/', submitQuizAttempt);
router.get('/', listQuizAttempts);
router.get('/:attemptId', getQuizAttempt);

export default router;