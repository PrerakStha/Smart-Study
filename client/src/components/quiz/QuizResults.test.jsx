
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import QuizResults from './QuizResults';

const questions = [
  {
    id: 'q1',
    questionText: 'What is JavaScript?',
    options: ['Language', 'Database', 'OS', 'Browser'],
    correctIndex: 0,
    explanation: 'JavaScript is a programming language.',
  },
  {
    id: 'q2',
    questionText: 'What is HTML?',
    options: ['Language', 'Markup language', 'Database', 'OS'],
    correctIndex: 1,
    explanation: 'HTML structures web pages.',
  },
  {
    id: 'q3',
    questionText: 'What is CSS?',
    options: ['Database', 'Browser', 'Stylesheet language', 'OS'],
    correctIndex: 2,
    explanation: 'CSS styles web pages.',
  },
];

const attempt = {
  totalScore: 2,
  total: 3,
  timeTaken: 125,
  timedOut: false,
  answers: [
    { questionId: 'q1', topic: 'JavaScript', selectedIndex: 0, correct: true },
    { questionId: 'q2', topic: 'HTML', selectedIndex: 0, correct: false },
    { questionId: 'q3', topic: 'CSS', selectedIndex: 2, correct: true },
  ],
};

function renderResults(props = {}) {
  return render(
    <MemoryRouter>
      <QuizResults
        attempt={attempt}
        questions={questions}
        onRetry={vi.fn()}
        {...props}
      />
    </MemoryRouter>
  );
}

describe('QuizResults', () => {
  it('displays the final score and percentage', () => {
    renderResults();

    expect(screen.getByText('2')).toBeInTheDocument();
    expect(screen.getByText('/3')).toBeInTheDocument();
    expect(screen.getByText('67%')).toBeInTheDocument();
  });

  it('displays the appropriate performance message', () => {
    renderResults();

    expect(screen.getByText('Good effort, keep going.')).toBeInTheDocument();
  });

  it('displays the time taken', () => {
    renderResults();

    expect(screen.getByText('Time taken: 2:05')).toBeInTheDocument();
  });

  it('displays topic-wise performance', () => {
    renderResults();

    expect(screen.getByText('By topic')).toBeInTheDocument();
    expect(screen.getByText('JavaScript')).toBeInTheDocument();
    expect(screen.getByText('HTML')).toBeInTheDocument();
    expect(screen.getByText('CSS')).toBeInTheDocument();
  });

  it('displays incorrectly answered questions', () => {
    renderResults();

    expect(screen.getByText('Review your mistakes (1)')).toBeInTheDocument();
    expect(screen.getByText('What is HTML?')).toBeInTheDocument();
    expect(screen.getByText('Your answer: A. Language')).toBeInTheDocument();
    expect(screen.getByText('Correct answer: B. Markup language')).toBeInTheDocument();
  });

  it('displays a special message when time runs out', () => {
    renderResults({
      attempt: { ...attempt, timedOut: true },
    });

    expect(screen.getByText('Time’s up! Your result')).toBeInTheDocument();
  });

  it('calls onRetry when Try again is clicked', () => {
    const onRetry = vi.fn();

    renderResults({ onRetry });

    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));

    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('provides a link back to workspace', () => {
    renderResults();

    expect(screen.getByRole('link', { name: 'Back to workspace' })).toHaveAttribute(
      'href',
      '/workspace'
    );
  });

  it('displays a message when no questions were answered correctly', () => {
    renderResults({
      attempt: {
        ...attempt,
        totalScore: 0,
        answers: attempt.answers.map((a) => ({ ...a, correct: false })),
      },
    });

    expect(screen.getByText('Keep practising, you’ll get there.')).toBeInTheDocument();
  });
});
