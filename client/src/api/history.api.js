import api from './axios';

// GET /history -> [{ documentId, topic, summaryReads: [date], attempts: [...], lastStudiedAt }]
export async function getStudyHistory() {
  const res = await api.get('/history');
  return res.data.data.history;
}

export async function recordSummaryView(documentId) {
  await api.post(`/history/summary/${documentId}`);
}