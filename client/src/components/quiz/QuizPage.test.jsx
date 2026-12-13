
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import QuizPage from '../../pages/QuizPage';
import { useMaterial } from '../../hooks/useMaterial';

vi.mock('../../hooks/useMaterial', () => ({
  useMaterial: vi.fn(),
}));

const data = {
  document: {
    id: 'doc1',
    fileName: 'JavaScript.pdf',
  },
  quiz: {
    id: 'quiz1',
    title: 'JavaScript Quiz',
    questions: [
      {
        id: 'q1',
        topic: 'JavaScript',
        questionText: 'What is JavaScript?',
        options: [
          'Programming language',
          'Database',
          'OS',
          'Browser',
        ],
        correctIndex: 0,
        explanation: 'JavaScript is a programming language.',
      },
    ],
  },
};

function renderQuiz() {
  return render(
    <MemoryRouter initialEntries={['/documents/doc1/quiz']}>
      <Routes>
        <Route
          path="/documents/:id/quiz"
          element={<QuizPage />}
        />
      </Routes>
    </MemoryRouter>
  );
}

describe('QuizPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('displays the loading state', () => {
    useMaterial.mockReturnValue({
      loading: true,
      error: '',
      data: null,
      reload: vi.fn(),
    });

    renderQuiz();

    expect(
      screen.getByText('Loading quiz…')
    ).toBeInTheDocument();
  });

  it('displays an error message', () => {
    useMaterial.mockReturnValue({
      loading: false,
      error: 'Unable to load quiz',
      data: null,
      reload: vi.fn(),
    });

    renderQuiz();

    expect(
      screen.getByText('Unable to load quiz')
    ).toBeInTheDocument();
  });

  it('calls reload when retry is clicked', () => {
    const reload = vi.fn();

    useMaterial.mockReturnValue({
      loading: false,
      error: 'Unable to load quiz',
      data: null,
      reload,
    });

    renderQuiz();

    fireEvent.click(
      screen.getByRole('button', { name: 'Try again' })
    );

    expect(reload).toHaveBeenCalledTimes(1);
  });

  it('displays an empty state when no quiz exists', () => {
    useMaterial.mockReturnValue({
      loading: false,
      error: '',
      data: {
        document: data.document,
        quiz: null,
      },
      reload: vi.fn(),
    });

    renderQuiz();

    expect(
      screen.getByText('No quiz for this document')
    ).toBeInTheDocument();
  });

  it('displays quiz introduction when quiz data is available', () => {
    useMaterial.mockReturnValue({
      loading: false,
      error: '',
      data,
      reload: vi.fn(),
    });

    renderQuiz();

    expect(
      screen.getByText('JavaScript Quiz')
    ).toBeInTheDocument();

    expect(
      screen.getByRole('button', { name: 'Start quiz' })
    ).toBeInTheDocument();
  });

  it('runs a quiz and displays the result after answering', () => {
    useMaterial.mockReturnValue({
      loading: false,
      error: '',
      data,
      reload: vi.fn(),
    });

    renderQuiz();

    fireEvent.click(
      screen.getByRole('button', { name: 'Start quiz' })
    );

    expect(
      screen.getByText('What is JavaScript?')
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', { name: /Programming language/ })
    );

    expect(
      screen.getByText('Correct!')
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', { name: 'See results' })
    );

    expect(
      screen.getByText('100%')
    ).toBeInTheDocument();

    expect(
      screen.getByText('Great work!')
    ).toBeInTheDocument();
  });
});
