import api from './axios';

// POST /quiz-attempts  -> 201 { data: { id, score, total, percentage, timeTakenSeconds, createdAt, review: [...] } }
// The server does the marking; we only send which option was picked.
// answers = [{ questionId, selectedIndex }]  (selectedIndex null = skipped)
export async function submitQuizAttempt({ quizId, timeTakenSeconds, answers }) {
  const res = await api.post('/quiz-attempts', { quizId, timeTakenSeconds, answers });
  return res.data.data;
}

// GET /quiz-attempts?quizId=&documentId=
// -> [{ id, quizId, documentId, score, total, percentage, timeTakenSeconds, createdAt }]  newest first, max 50
export async function listQuizAttempts({ quizId, documentId } = {}) {
  const res = await api.get('/quiz-attempts', { params: { quizId, documentId } });
  return res.data.data;
}

// GET /quiz-attempts/:id  -> the summary above + review: [{ questionId, questionText, options,
//   selectedIndex, correctIndex, explanation, topic, isCorrect }]
export async function getQuizAttempt(id) {
  const res = await api.get(`/quiz-attempts/${id}`);
  return res.data.data;
}
