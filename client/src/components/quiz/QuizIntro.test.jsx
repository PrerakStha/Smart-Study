
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import QuizIntro from './QuizIntro';

const quiz = {
  title: 'JavaScript Fundamentals',
  questions: [
    { topic: 'Variables' },
    { topic: 'Variables' },
    { topic: 'Functions' },
  ],
};

describe('QuizIntro', () => {
  it('displays the quiz title', () => {
    render(
      <QuizIntro
        quiz={quiz}
        fileName="JavaScript.pdf"
        limitMin={0}
        onLimitChange={vi.fn()}
        onStart={vi.fn()}
      />
    );

    expect(screen.getByText('JavaScript Fundamentals')).toBeInTheDocument();
  });

  it('displays the number of questions and topics', () => {
    render(
      <QuizIntro
        quiz={quiz}
        fileName="JavaScript.pdf"
        limitMin={0}
        onLimitChange={vi.fn()}
        onStart={vi.fn()}
      />
    );

    expect(screen.getByText(/3 questions across 2 topics/)).toBeInTheDocument();
    expect(screen.getByText(/JavaScript.pdf/)).toBeInTheDocument();
  });

  it('displays the available time limits', () => {
    render(
      <QuizIntro
        quiz={quiz}
        fileName="JavaScript.pdf"
        limitMin={0}
        onLimitChange={vi.fn()}
        onStart={vi.fn()}
      />
    );

    expect(screen.getByRole('radio', { name: 'No time limit' })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: '5 min' })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: '10 min' })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: '15 min' })).toBeInTheDocument();
  });

  it('marks the selected time limit', () => {
    render(
      <QuizIntro
        quiz={quiz}
        fileName="JavaScript.pdf"
        limitMin={10}
        onLimitChange={vi.fn()}
        onStart={vi.fn()}
      />
    );

    expect(screen.getByRole('radio', { name: '10 min' })).toHaveAttribute('aria-checked', 'true');
    expect(screen.getByRole('radio', { name: '5 min' })).toHaveAttribute('aria-checked', 'false');
  });

  it('calls onLimitChange when a time limit is selected', () => {
    const onLimitChange = vi.fn();

    render(
      <QuizIntro
        quiz={quiz}
        fileName="JavaScript.pdf"
        limitMin={0}
        onLimitChange={onLimitChange}
        onStart={vi.fn()}
      />
    );

    fireEvent.click(screen.getByRole('radio', { name: '10 min' }));

    expect(onLimitChange).toHaveBeenCalledWith(10);
  });

  it('calls onStart when Start quiz is clicked', () => {
    const onStart = vi.fn();

    render(
      <QuizIntro
        quiz={quiz}
        fileName="JavaScript.pdf"
        limitMin={0}
        onLimitChange={vi.fn()}
        onStart={onStart}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: 'Start quiz' }));

    expect(onStart).toHaveBeenCalledTimes(1);
  });
});
