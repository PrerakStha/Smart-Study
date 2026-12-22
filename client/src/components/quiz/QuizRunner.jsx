import { useCallback, useEffect, useRef, useState } from 'react';
import { submitQuizAttempt } from '../../api/quizAttempts.api';
import QuizIntro from './QuizIntro';
import QuestionCard from './QuestionCard';
import QuizResults from './QuizResults';

// The quiz state machine: intro -> running -> results.
//   saveAttempts  true for a real quiz (the result is sent to the server, FR15),
//                 false for the practice set (questions come from several quizzes)
//   documentId    used for the "View history" link
export default function QuizRunner({ quiz, fileName, documentId, saveAttempts = true }) {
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
  const finishedRef = useRef(false); // finish() can be triggered twice (timer + last "Next"); only count once
  const payloadRef = useRef(null); // what we send to the server, kept so "Try saving again" can resend it

  const save = useCallback(async () => {
    if (!payloadRef.current) return;
    setSaveStatus('saving');
    try {
      await submitQuizAttempt(payloadRef.current);
      setSaveStatus('saved');
    } catch {
      setSaveStatus('error');
    }
  }, []);

  const finish = useCallback(
    (timedOut = false) => {
      if (finishedRef.current) return;
      finishedRef.current = true;

      const given = answersRef.current;
      const timeTaken = Math.round((Date.now() - startRef.current) / 1000);
      const detail = questions.map((q, i) => ({
        questionId: q.id,
        topic: q.topic,
        selectedIndex: given[i],
        correct: given[i] === q.correctIndex,
      }));

      // Shown straight away. The server marks the same way (unanswered = wrong) when it saves the attempt.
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

      if (saveAttempts) {
        payloadRef.current = {
          quizId: quiz.id,
          timeTakenSeconds: timeTaken,
          answers: questions.map((q, i) => ({ questionId: q.id, selectedIndex: given[i] })),
        };
        save();
      }
    },
    [questions, quiz.id, saveAttempts, save]
  );

  const start = () => {
    const blank = Array(questions.length).fill(null);
    answersRef.current = blank;
    finishedRef.current = false;
    payloadRef.current = null;
    setAnswers(blank);
    setIndex(0);
    setAttempt(null);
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
      {phase === 'results' && (
        <QuizResults
          attempt={attempt}
          questions={questions}
          onRetry={start}
          saveStatus={saveAttempts ? saveStatus : 'idle'}
          onRetrySave={save}
          historyTo={documentId ? `/documents/${documentId}/attempts` : undefined}
        />
      )}
    </>
  );
}
