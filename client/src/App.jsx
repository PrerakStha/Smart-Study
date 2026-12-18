
import { Navigate, Route, Routes } from "react-router-dom";

import AuthPage from "./pages/AuthPage.jsx";
import WorkspacePage from "./pages/WorkspacePage.jsx";
import DashboardPage from "./pages/DashboardPage.jsx";
import QuizPage from "./pages/QuizPage.jsx";
import FlashcardsPage from "./pages/FlashcardsPage.jsx";
import SummaryPage from "./pages/SummaryPage.jsx";
import StudyListPage from "./pages/StudyListPage.jsx";
import ProfilePage from "./pages/ProfilePage.jsx";

import AppLayout from "./components/layout/AppLayout.jsx";
import { useAuth } from "./hooks/useAuth.js";

function ProtectedLayout() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p>Loading Smart Study...</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  return <AppLayout />;
}

function PublicRoute() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p>Loading Smart Study...</p>
      </div>
    );
  }

  if (user) {
    return <Navigate to="/workspace" replace />;
  }

  return <AuthPage />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/auth" element={<PublicRoute />} />

      <Route element={<ProtectedLayout />}>
        <Route path="/" element={<Navigate to="/workspace" replace />} />
        <Route path="/workspace" element={<WorkspacePage />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/quizzes" element={<QuizPage />} />
        <Route path="/flashcards" element={<FlashcardsPage />} />
        <Route path="/summary" element={<SummaryPage />} />
        <Route path="/study-list" element={<StudyListPage />} />
        <Route path="/profile" element={<ProfilePage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
