import { Router } from 'express';
import { protect } from '../middleware/auth.middleware.js';
import {
  getProfileStats,
  changeEmail,
  deleteAccount,
} from '../controllers/profile.controller.js';

const router = Router();

router.use(protect);

router.get('/stats', getProfileStats);
router.put('/email', changeEmail);
router.delete('/', deleteAccount);

export default router;