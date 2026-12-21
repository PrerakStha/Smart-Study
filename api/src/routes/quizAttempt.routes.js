import { Router } from 'express';
import { protect } from '../middleware/auth.middleware.js';
import { validateBody } from '../utils/validateBody.js';
import { submitQuizAttemptSchema } from '../validators/quizAttempt.validator.js';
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
router.post('/', validateBody(submitQuizAttemptSchema), submitQuizAttempt);

export default router;