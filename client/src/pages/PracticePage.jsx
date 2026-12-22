import { Link } from 'react-router-dom';
import { getProfileStats } from '../api/profile.api';
import { getDocumentMaterial, listDocuments } from '../api/documents.api';
import { useRequest } from '../hooks/useRequest';
import { buildPracticeSet } from '../utils/practice';
import PageShell, { BackLink, LoadingBlock, ErrorBlock, EmptyBlock } from '../components/study/PageShell';
import QuizRunner from '../components/quiz/QuizRunner';

// Finds the user's weak topics, then collects questions on those topics from their existing quizzes
async function loadPractice() {
  const stats = await getProfileStats();
  const weakTopics = stats.weakTopics ?? [];
  if (weakTopics.length === 0) return { weakTopics, questions: [] };

  const docs = (await listDocuments()).filter((d) => d.status === 'ready' && d.questionCount > 0);
  const results = await Promise.allSettled(docs.map((d) => getDocumentMaterial(d.id)));
  const materials = results.filter((r) => r.status === 'fulfilled').map((r) => r.value);

  return { weakTopics, questions: buildPracticeSet(materials, weakTopics, 10) };
}

// "Practice weak topics" (FR19)
export default function PracticePage() {
  const { loading, error, data, reload } = useRequest(loadPractice);

  return (
    <PageShell>
      <BackLink to="/dashboard">Back to dashboard</BackLink>
      {loading && <LoadingBlock label="Building your practice set…" />}
      {!loading && error && <ErrorBlock message={error} onRetry={reload} />}

      {!loading && !error && data.weakTopics.length === 0 && (
        <EmptyBlock
          title="No weak topics yet"
          text="Take a few quizzes first. The topics you get wrong will show up here for practice."
        >
          <Link
            to="/quizzes"
            className="mt-5 inline-block rounded-lg bg-brand px-5 py-2.5 text-sm font-semibold text-surface transition hover:bg-brand-hover"
          >
            Go to quizzes
          </Link>
        </EmptyBlock>
      )}

      {!loading && !error && data.weakTopics.length > 0 && data.questions.length === 0 && (
        <EmptyBlock
          title="No practice questions found"
          text="We couldn’t find questions for your weak topics in your current documents."
        />
      )}

      {!loading && !error && data.questions.length > 0 && (
        <>
          <div className="mb-5 rounded-xl border border-line bg-card px-5 py-4 text-sm text-zinc-400">
            <p>
              Focusing on:{' '}
              <span className="text-zinc-200">{data.weakTopics.map((t) => t.topic).join(', ')}</span>
            </p>
            <p className="mt-1 text-xs text-zinc-500">Practice sets aren’t saved to your quiz history.</p>
          </div>
          <QuizRunner
            key="practice"
            quiz={{ id: 'practice', title: 'Practice: weak topics', questions: data.questions }}
            fileName="your documents"
            saveAttempts={false}
          />
        </>
      )}
    </PageShell>
  );
}
