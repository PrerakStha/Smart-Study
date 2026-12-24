import api from './axios';

export const submitQuizAttempt = (payload) => api.post('/quiz-attempts', payload);
export const getQuizAttempts = (params) => api.get('/quiz-attempts', { params });
export const getQuizAttempt = (id) => api.get(`/quiz-attempts/${id}`);