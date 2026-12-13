
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import QuestionCard, { formatTime } from './QuestionCard';

const question = {
  id: 'q1',
  questionText: 'What is JavaScript?',
  options: ['Programming language', 'Database', 'Operating system', 'Browser'],
  correctIndex: 0,
  explanation: 'JavaScript is a programming language.',
};

describe('QuestionCard', () => {
  it('displays the question and options', () => {
    render(
      <QuestionCard
        question={question}
        index={0}
        total={2}
        selected={null}
        onSelect={vi.fn()}
        onNext={vi.fn()}
        secondsLeft={null}
      />
    );

    expect(screen.getByText('What is JavaScript?')).toBeInTheDocument();
    expect(screen.getByText('Programming language')).toBeInTheDocument();
    expect(screen.getByText('Database')).toBeInTheDocument();
    expect(screen.getByText('Question 1 of 2')).toBeInTheDocument();
  });

  it('calls onSelect when an option is clicked', () => {
    const onSelect = vi.fn();

    render(
      <QuestionCard
        question={question}
        index={0}
        total={2}
        selected={null}
        onSelect={onSelect}
        onNext={vi.fn()}
        secondsLeft={null}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /Programming language/ }));

    expect(onSelect).toHaveBeenCalledWith(0);
  });

  it('displays correct answer feedback', () => {
    render(
      <QuestionCard
        question={question}
        index={0}
        total={2}
        selected={0}
        onSelect={vi.fn()}
        onNext={vi.fn()}
        secondsLeft={null}
      />
    );

    expect(screen.getByText('Correct!')).toBeInTheDocument();
    expect(screen.getByText('Correct answer')).toBeInTheDocument();
    expect(screen.getByText(question.explanation)).toBeInTheDocument();
  });

  it('displays incorrect answer feedback', () => {
    render(
      <QuestionCard
        question={question}
        index={0}
        total={2}
        selected={1}
        onSelect={vi.fn()}
        onNext={vi.fn()}
        secondsLeft={null}
      />
    );

    expect(screen.getByText('Not quite.')).toBeInTheDocument();
    expect(screen.getByText('Your answer')).toBeInTheDocument();
  });

  it('displays the next question button after answering', () => {
    render(
      <QuestionCard
        question={question}
        index={0}
        total={2}
        selected={0}
        onSelect={vi.fn()}
        onNext={vi.fn()}
        secondsLeft={null}
      />
    );

    expect(screen.getByRole('button', { name: 'Next question' })).toBeInTheDocument();
  });

  it('displays See results on the last question', () => {
    render(
      <QuestionCard
        question={question}
        index={1}
        total={2}
        selected={0}
        onSelect={vi.fn()}
        onNext={vi.fn()}
        secondsLeft={null}
      />
    );

    expect(screen.getByRole('button', { name: 'See results' })).toBeInTheDocument();
  });

  it('calls onNext when the next button is clicked', () => {
    const onNext = vi.fn();

    render(
      <QuestionCard
        question={question}
        index={0}
        total={2}
        selected={0}
        onSelect={vi.fn()}
        onNext={onNext}
        secondsLeft={null}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: 'Next question' }));

    expect(onNext).toHaveBeenCalledTimes(1);
  });

  it('supports keyboard shortcuts for selecting answers', () => {
    const onSelect = vi.fn();

    render(
      <QuestionCard
        question={question}
        index={0}
        total={2}
        selected={null}
        onSelect={onSelect}
        onNext={vi.fn()}
        secondsLeft={null}
      />
    );

    fireEvent.keyDown(window, { key: 'a' });

    expect(onSelect).toHaveBeenCalledWith(0);
  });

  it('displays the remaining time', () => {
    render(
      <QuestionCard
        question={question}
        index={0}
        total={2}
        selected={null}
        onSelect={vi.fn()}
        onNext={vi.fn()}
        secondsLeft={90}
      />
    );

    expect(screen.getByLabelText('Time left')).toHaveTextContent('1:30');
  });
});

describe('formatTime', () => {
  it('formats seconds into minutes and seconds', () => {
    expect(formatTime(90)).toBe('1:30');
  });

  it('formats zero seconds correctly', () => {
    expect(formatTime(0)).toBe('0:00');
  });

  it('formats seconds below ten with a leading zero', () => {
    expect(formatTime(65)).toBe('1:05');
  });
});
