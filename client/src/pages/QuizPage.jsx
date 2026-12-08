import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useMaterial } from '../hooks/useMaterial';
import PageShell, { BackLink, LoadingBlock, ErrorBlock, EmptyBlock } from '../components/study/PageShell';
import QuizIntro from '../components/quiz/QuizIntro';
import QuestionCard from '../components/quiz/QuestionCard';
import QuizResults from '../components/quiz/QuizResults';

// The quiz state machine: intro -> running -> results
function QuizRunner({ quiz, fileName }) {
  const { questions } = quiz;
  const [phase, setPhase] = useState('intro');
  const [limitMin, setLimitMin] = useState(0); // 0 = no limit
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState(() => Array(questions.length).fill(null)); // chosen option per question
  const [secondsLeft, setSecondsLeft] = useState(null);
  const [attempt, setAttempt] = useState(null);

  const answersRef = useRef(answers); // latest answers, readable from the timer
  const startRef = useRef(0);

  const finish = useCallback(
    (timedOut = false) => {
      const given = answersRef.current;
      const detail = questions.map((q, i) => ({
        questionId: q.id,
        topic: q.topic,
        selectedIndex: given[i],
        correct: given[i] === q.correctIndex,
      }));
      // This is the shape of an "Attempt" in the ERD. Once the backend has
      // POST /api/quizzes/:id/attempts, send it from here (FR15).
      setAttempt({
        quizId: quiz.id,
        totalScore: detail.filter((a) => a.correct).length,
        total: questions.length,
        timeTaken: Math.round((Date.now() - startRef.current) / 1000),
        timedOut,
        completedAt: new Date().toISOString(),
        answers: detail,
      });
      setPhase('results');
    },
    [questions, quiz.id]
  );

  const start = () => {
    const blank = Array(questions.length).fill(null);
    answersRef.current = blank;
    setAnswers(blank);
    setIndex(0);
    setAttempt(null);
    startRef.current = Date.now();
    setSecondsLeft(limitMin ? limitMin * 60 : null);
    setPhase('running');
  };

  // Countdown (only when a time limit was chosen). Based on the clock, so it stays accurate in background tabs.
  useEffect(() => {
    if (phase !== 'running' || !limitMin) return undefined;
    const tick = () => {
      const left = limitMin * 60 - Math.floor((Date.now() - startRef.current) / 1000);
      if (left <= 0) {
        setSecondsLeft(0);
        finish(true);
      } else {
        setSecondsLeft(left);
      }
    };
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [phase, limitMin, finish]);

  const select = (optionIndex) => {
    if (answersRef.current[index] !== null) return; // answers are final (instant feedback)
    const next = [...answersRef.current];
    next[index] = optionIndex;
    answersRef.current = next;
    setAnswers(next);
  };

  const next = () => {
    if (index + 1 >= questions.length) finish(false);
    else setIndex(index + 1);
  };

  return (
    <>
      {phase === 'intro' && (
        <QuizIntro quiz={quiz} fileName={fileName} limitMin={limitMin} onLimitChange={setLimitMin} onStart={start} />
      )}
      {phase === 'running' && (
        <QuestionCard
          key={index}
          question={questions[index]}
          index={index}
          total={questions.length}
          selected={answers[index]}
          onSelect={select}
          onNext={next}
          secondsLeft={secondsLeft}
        />
      )}
      {phase === 'results' && <QuizResults attempt={attempt} questions={questions} onRetry={start} />}
    </>
  );
}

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
        <QuizRunner key={data.quiz.id} quiz={data.quiz} fileName={data.document.fileName} />
      )}
    </PageShell>
  );
}