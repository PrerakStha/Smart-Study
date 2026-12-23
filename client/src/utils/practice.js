import { shuffle } from './shuffle';

const norm = (s) => String(s).trim().toLowerCase();

// Builds a practice quiz out of questions you already have, keeping only the ones whose
// topic is one of the user's weak topics (FR19).
//   materials: results of GET /documents/:id/material  (each has quiz.questions)
//   weakTopics: [{ topic, ... }] from GET /profile/stats
export function buildPracticeSet(materials, weakTopics, limit = 10) {
  const weak = new Set(weakTopics.map((t) => norm(t.topic ?? t)));
  const pool = [];

  materials.forEach((m) => {
    (m?.quiz?.questions ?? []).forEach((q) => {
      if (weak.has(norm(q.topic))) pool.push(q);
    });
  });

  return shuffle(pool).slice(0, limit);
}
