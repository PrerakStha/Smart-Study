import { asyncHandler } from '../utils/asyncHandler.js';
import * as service from '../services/quizAttempt.service.js';

// POST /api/quiz-attempts
// body: { quizId, timeTakenSeconds, answers: [{ questionId, selectedIndex }] }
export const submitQuizAttempt = asyncHandler(async (req, res) => {
  const data = await service.submitAttempt(req.user, req.body || {});
  res.status(201).json({ success: true, data });
});

// GET /api/quiz-attempts?quizId=...&documentId=...
export const listQuizAttempts = asyncHandler(async (req, res) => {
  const { quizId, documentId } = req.query;
  const data = await service.listAttempts(req.user, { quizId, documentId });
  res.json({ success: true, data });
});

// GET /api/quiz-attempts/:attemptId
export const getQuizAttempt = asyncHandler(async (req, res) => {
  const data = await service.getAttempt(req.user, req.params.attemptId);
  res.json({ success: true, data });
});