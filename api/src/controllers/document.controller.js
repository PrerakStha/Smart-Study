import path from 'node:path';
import mongoose from 'mongoose';
import { Document } from '../models/Document.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { startProcessing } from '../services/generation.service.js';
import { removeFile } from '../services/storage/index.js';
import { FlashcardProgress } from '../models/FlashcardProgress.js';
import { getStudyMaterial, deleteStudyMaterial } from '../services/studyMaterial.service.js';

const cleanName = (name) =>
  path.basename(name).replace(/[\u0000-\u001f]/g, '').trim().slice(0, 255) || 'untitled';

// Filtering by userId means other users' documents look like they don't exist (NFR8)
async function findOwnedDocument(req) {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) throw new ApiError(404, 'Document not found');

  const document = await Document.findOne({ _id: id, userId: req.user._id });
  if (!document) throw new ApiError(404, 'Document not found');
  return document;
}

// POST /api/documents/upload  (FR4-FR6, FR8)
// By the time we get here: authenticated, rate-limited, file saved + verified, options validated.
export const uploadDocument = asyncHandler(async (req, res) => {
  const { file } = req;
  const { summary, quiz, flashcards } = req.body;

  const doc = await Document.create({
    userId: req.user._id,
    fileName: cleanName(file.originalname),
    fileType: path.extname(file.originalname).slice(1).toLowerCase(), // 'pdf' | 'txt'
    fileSize: file.size,
    fileUrl: file.filename,
    generate: { summary, quiz, flashcards },
    status: 'processing',
  });

  // NFR1: answer immediately, keep working in the background
  res.status(202).json({
    success: true,
    message: 'Upload accepted. Processing has started.',
    data: { document: doc },
  });

  startProcessing(doc._id);
});

// GET /api/documents  (FR7)
export const listDocuments = asyncHandler(async (req, res) => {
  const documents = await Document.find({ userId: req.user._id })
    .sort({ uploadedAt: -1 })
    .limit(100);

  res.json({ success: true, data: { documents } });
});

// GET /api/documents/:id
export const getDocument = asyncHandler(async (req, res) => {
  const document = await findOwnedDocument(req);
  res.json({ success: true, data: { document } });
});

// GET /api/documents/:id/material  (FR13): summary + quiz questions + flashcards
export const getDocumentMaterial = asyncHandler(async (req, res) => {
  const document = await findOwnedDocument(req);

  if (document.status === 'processing') {
    throw new ApiError(409, 'This document is still being processed. Try again shortly.');
  }
  if (document.status === 'failed') {
    throw new ApiError(409, document.errorMessage || 'Generation failed for this document.');
  }

  const material = await getStudyMaterial(document._id);
  res.json({ success: true, data: { document, ...material } });
});

// DELETE /api/documents/:id - removes the document, its study material and its saved file
export const deleteDocument = asyncHandler(async (req, res) => {
  const document = await findOwnedDocument(req);

  if (document.status === 'processing') {
    throw new ApiError(409, 'This document is still being processed. Try again shortly.');
  }

  // fileUrl is hidden by default, so ask for it here
  const withFile = await Document.findById(document._id).select('+fileUrl');

  await deleteStudyMaterial(document._id);
  await FlashcardProgress.deleteMany({ documentId: document._id });
  await document.deleteOne();
  if (withFile?.fileUrl) await removeFile(withFile.fileUrl).catch(() => {});

  res.json({ success: true, message: 'Document deleted.' });
});

// PATCH /api/documents/:id   body: { fileName }
export const renameDocument = asyncHandler(async (req, res) => {
  const document = await findOwnedDocument(req);
  document.fileName = cleanName(req.body.fileName);
  await document.save();
  res.json({ success: true, message: 'Document renamed', data: { document } });
});