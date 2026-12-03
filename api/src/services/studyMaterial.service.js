import { Summary } from '../models/Summary.js';
import { Quiz } from '../models/Quiz.js';
import { Question } from '../models/Question.js';
import { Flashcard } from '../models/Flashcard.js';

// First ~200 characters, cut at a word boundary (shown in "My documents")
function makePreview(text, max = 200) {
  const flat = text.replace(/\s+/g, ' ').trim();
  if (flat.length <= max) return flat;
  return `${flat.slice(0, max).replace(/\s+\S*$/, '')}…`;
}

export async function deleteStudyMaterial(documentId) {
  const quizzes = await Quiz.find({ documentId }).select('_id');
  await Question.deleteMany({ quizId: { $in: quizzes.map((q) => q._id) } });
  await Promise.all([
    Quiz.deleteMany({ documentId }),
    Summary.deleteMany({ documentId }),
    Flashcard.deleteMany({ documentId }),
  ]);
}

// Saves validated material. If anything fails halfway, removes what was saved
// so a failed document never has leftover half-material.
// Returns the numbers shown in "My documents" (FR7).
export async function saveStudyMaterial(doc, material) {
  const result = { summaryPreview: null, questionCount: 0, flashcardCount: 0 };

  try {
    if (material.summary) {
      await Summary.create({
        documentId: doc._id,
        content: material.summary.content,
        keyPoints: material.summary.keyPoints,
      });
      result.summaryPreview = makePreview(material.summary.content);
    }

    if (material.questions.length) {
      const quiz = await Quiz.create({
        documentId: doc._id,
        userId: doc.userId,
        title: `${doc.fileName.replace(/\.[^.]+$/, '')} quiz`,
      });
      await Question.insertMany(
        material.questions.map((q) => ({
          quizId: quiz._id,
          questionText: q.question,
          options: q.options,
          correctIndex: q.correctIndex,
          explanation: q.explanation,
          topic: q.topic,
        }))
      );
      result.questionCount = material.questions.length;
    }

    if (material.flashcards.length) {
      await Flashcard.insertMany(
        material.flashcards.map((c) => ({ documentId: doc._id, front: c.front, back: c.back }))
      );
      result.flashcardCount = material.flashcards.length;
    }

    return result;
  } catch (err) {
    await deleteStudyMaterial(doc._id).catch(() => {});
    throw err;
  }
}

// Everything generated for a document, for the summary / quiz / flashcard pages
export async function getStudyMaterial(documentId) {
  const [summary, quiz, flashcards] = await Promise.all([
    Summary.findOne({ documentId }),
    Quiz.findOne({ documentId }),
    Flashcard.find({ documentId }).sort({ _id: 1 }),
  ]);
  const questions = quiz ? await Question.find({ quizId: quiz._id }).sort({ _id: 1 }) : [];

  return {
    summary,
    quiz: quiz ? { ...quiz.toJSON(), questions } : null,
    flashcards,
  };
}