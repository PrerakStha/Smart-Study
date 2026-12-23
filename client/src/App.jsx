import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "./hooks/useAuth";
import AuthPage from "./pages/AuthPage";
import WorkspacePage from "./pages/WorkspacePage";
import SummaryPage from "./pages/SummaryPage";
import QuizPage from "./pages/QuizPage";
import FlashcardsPage from "./pages/FlashcardsPage";
import StudyListPage from "./pages/StudyListPage";
import DashboardPage from "./pages/DashboardPage";
import ProfilePage from "./pages/ProfilePage";
import AppLayout from "./components/layout/AppLayout";
import ProtectedRoute, {
  FullScreenSpinner,
} from "./components/layout/ProtectedRoute";
import AttemptHistoryPage from "./pages/AttemptHistoryPage";
import AttemptReviewPage from "./pages/AttemptReviewPage";
import PracticePage from "./pages/PracticePage";

// Logged-in users shouldn't see the login page again
function PublicOnlyRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <FullScreenSpinner />;
  return user ? <Navigate to="/workspace" replace /> : children;
}

export default function App() {
  return (
    <Routes>
      <Route
        path="/auth"
        element={
          <PublicOnlyRoute>
            <AuthPage />
          </PublicOnlyRoute>
        }
      />

      {/* Everything inside here needs a login and gets the navbar */}
      <Route
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/workspace" element={<WorkspacePage />} />
        <Route path="/quizzes" element={<StudyListPage kind="quiz" />} />
        <Route
          path="/flashcards"
          element={<StudyListPage kind="flashcards" />}
        />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/documents/:id/summary" element={<SummaryPage />} />
        <Route path="/documents/:id/quiz" element={<QuizPage />} />
        <Route path="/documents/:id/flashcards" element={<FlashcardsPage />} />

        <Route
          path="/documents/:id/attempts"
          element={<AttemptHistoryPage />}
        />
        <Route path="/attempts/:attemptId" element={<AttemptReviewPage />} />
        <Route path="/practice" element={<PracticePage />} />
      </Route>

      <Route path="/" element={<Navigate to="/workspace" replace />} />
      <Route path="*" element={<Navigate to="/workspace" replace />} />
    </Routes>
  );
}
