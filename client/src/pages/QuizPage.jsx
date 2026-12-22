import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useMaterial } from '../hooks/useMaterial';
import { submitQuizAttempt } from '../api/quizAttempt.api';
import PageShell, { BackLink, LoadingBlock, ErrorBlock, EmptyBlock } from '../components/study/PageShell';
import QuizIntro from '../components/quiz/QuizIntro';
import QuestionCard from '../components/quiz/QuestionCard';
import QuizResults from '../components/quiz/QuizResults';
import QuizHistory from '../components/quiz/QuizHistory';

// The quiz state machine: intro -> running -> results
function QuizRunner({ quiz, fileName }) {
  const { questions } = quiz;
  const [phase, setPhase] = useState('intro');
  const [limitMin, setLimitMin] = useState(0); // 0 = no limit
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState(() => Array(questions.length).fill(null)); // chosen option per question
  const [secondsLeft, setSecondsLeft] = useState(null);
  const [attempt, setAttempt] = useState(null);
  const [saveStatus, setSaveStatus] = useState('idle'); // idle | saving | saved | error

  const answersRef = useRef(answers); // latest answers, readable from the timer
  const startRef = useRef(0);
  const savedRef = useRef(false); // makes sure one attempt is saved only once

  const finish = useCallback(
    (timedOut = false) => {
      const given = answersRef.current;
      const detail = questions.map((q, i) => ({
        questionId: q.id,
        topic: q.topic,
        selectedIndex: given[i],
        correct: given[i] === q.correctIndex,
      }));
      const timeTaken = Math.round((Date.now() - startRef.current) / 1000);

      setAttempt({
        quizId: quiz.id,
        totalScore: detail.filter((a) => a.correct).length,
        total: questions.length,
        timeTaken,
        timedOut,
        completedAt: new Date().toISOString(),
        answers: detail,
      });
      setPhase('results');

      // Save the attempt. The server marks it again, so the score can't be faked.
      if (savedRef.current) return;
      savedRef.current = true;
      setSaveStatus('saving');
      submitQuizAttempt({
        quizId: quiz.id,
        timeTakenSeconds: timeTaken,
        answers: detail.map(({ questionId, selectedIndex }) => ({ questionId, selectedIndex })),
      })
        .then(() => setSaveStatus('saved'))
        .catch(() => setSaveStatus('error'));
    },
    [questions, quiz.id]
  );

  const start = () => {
    const blank = Array(questions.length).fill(null);
    answersRef.current = blank;
    setAnswers(blank);
    setIndex(0);
    setAttempt(null);
    savedRef.current = false;
    setSaveStatus('idle');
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
        <>
          <QuizIntro quiz={quiz} fileName={fileName} limitMin={limitMin} onLimitChange={setLimitMin} onStart={start} />
          <QuizHistory quizId={quiz.id} />
        </>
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
      {phase === 'results' && (
        <>
          {saveStatus === 'saving' && (
            <p role="status" className="mb-4 text-sm text-zinc-400">
              Saving your result…
            </p>
          )}
          {saveStatus === 'saved' && (
            <p role="status" className="mb-4 text-sm text-emerald-300">
              Result saved to your history.
            </p>
          )}
          {saveStatus === 'error' && (
            <p
              role="alert"
              className="mb-4 rounded-lg border border-red-400/30 bg-red-400/10 px-4 py-3 text-sm text-red-300"
            >
              Could not save this result. Your score is still shown below.
            </p>
          )}
          <QuizResults attempt={attempt} questions={questions} onRetry={start} />
        </>
      )}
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