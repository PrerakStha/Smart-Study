import { Router } from 'express';
import { protect } from '../middleware/auth.middleware.js';
import { getStudyHistory, recordSummaryView } from '../controllers/history.controller.js';

const router = Router();

router.use(protect);

router.get('/', getStudyHistory);
router.post('/summary/:documentId', recordSummaryView);

export default router;