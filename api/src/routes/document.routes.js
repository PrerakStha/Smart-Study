import { Router } from 'express';
import { protect } from '../middleware/auth.middleware.js';
import { uploadLimiter } from '../middleware/rateLimit.middleware.js';
import {
  uploadDocumentFile,
  verifyFileContent,
  discardUploadOnError,
} from '../middleware/upload.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { uploadOptionsSchema, renameDocumentSchema } from '../validators/document.validator.js';
import {
  uploadDocument,
  listDocuments,
  getDocument,
  getDocumentMaterial,
  deleteDocument,
  renameDocument,
} from '../controllers/document.controller.js';

const router = Router();

router.use(protect);

router.get('/', listDocuments);
router.get('/:id', getDocument);
router.get('/:id/material', getDocumentMaterial);
router.delete('/:id', deleteDocument);
router.patch('/:id', validate(renameDocumentSchema), renameDocument);

router.post(
  '/upload',
  uploadLimiter,
  uploadDocumentFile,
  verifyFileContent,
  validate(uploadOptionsSchema),
  uploadDocument,
  discardUploadOnError
);

export default router;