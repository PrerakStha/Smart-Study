import { Router } from 'express';
import { protect } from '../middleware/auth.middleware.js';
import { getDashboardStats } from '../controllers/dashboard.controller.js';

const router = Router();

router.use(protect); // dashboard needs a login, same as the document routes

router.get('/stats', getDashboardStats);

export default router;