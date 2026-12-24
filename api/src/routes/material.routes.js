import { Router } from 'express';

import { protect } from '../middleware/auth.middleware.js';
import { authorize } from '../middleware/role.middleware.js';
import { uploadLimiter } from '../middleware/rateLimit.middleware.js';

import {
  uploadMaterialFile,
  verifyMaterialFile,
  discardMaterialOnError,
} from '../middleware/material.upload.middleware.js';

import {
  listMaterials,
  uploadMaterial,
  downloadMaterial,
  deleteMaterial,
} from '../controllers/material.controller.js';

const router = Router();

// All routes require authentication
router.use(protect);

// Students and teachers can view materials
router.get('/', listMaterials);

// Students and teachers can download materials
router.get('/:id/download', downloadMaterial);

// Only teachers can upload materials
router.post(
  '/',
  authorize('teacher'),
  uploadLimiter,
  uploadMaterialFile,
  verifyMaterialFile,
  uploadMaterial
);

// Only teachers can delete materials
router.delete(
  '/:id',
  authorize('teacher'),
  deleteMaterial
);

// Remove uploaded files if an error occurs
router.use(discardMaterialOnError);

export default router;