import api from './axios';

// GET /profile/stats -> { data: { stats: { memberSince, documents, readyDocuments, quizzesTaken, averageScore,
//   bestScore, flashcards: { total, mastered, learning, percentMastered }, weakTopics: [{ topic, total, correct, accuracy }] } } }
export async function getProfileStats() {
  const res = await api.get('/profile/stats');
  return res.data.data.stats;
}

// PUT /profile/email { email, currentPassword } -> { data: { user } }
export async function changeEmail({ email, currentPassword }) {
  const res = await api.put('/profile/email', { email, currentPassword });
  return res.data.data.user;
}

// DELETE /profile { password }: removes the account and everything the user owns
export async function deleteAccount({ password }) {
  await api.delete('/profile', { data: { password } });
}
