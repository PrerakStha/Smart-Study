import { Link, useParams } from 'react-router-dom';
import { useMaterial } from '../hooks/useMaterial';
import PageShell, { BackLink, LoadingBlock, ErrorBlock, EmptyBlock } from '../components/study/PageShell';
import QuizRunner from '../components/quiz/QuizRunner';

export default function QuizPage() {
  const { id } = useParams();
  const { loading, error, data, reload } = useMaterial(id);

  return (
    <PageShell>
      <BackLink />
      {loading && <LoadingBlock label="Loading quiz…" />}
      {!loading && error && <ErrorBlock message={error} onRetry={reload} />}
      {!loading && !error && (!data.quiz || data.quiz.questions.length === 0) && (
        <EmptyBlock
          title="No quiz for this document"
          text="Quiz wasn’t selected when this file was uploaded. Upload it again and tick Quiz to get one."
        >
          <Link to="/workspace" className="mt-5 inline-block text-sm text-brand hover:underline">
            Go to workspace
          </Link>
        </EmptyBlock>
      )}
      {!loading && !error && data.quiz?.questions.length > 0 && (
        <QuizRunner
          key={data.quiz.id}
          quiz={data.quiz}
          fileName={data.document.fileName}
          documentId={data.document.id}
        />
      )}
    </PageShell>
  );
}
