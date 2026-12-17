import { Navigate, Route, Routes } from "react-router-dom";
import AuthPage from "./pages/AuthPage.jsx";
import LandingPage from "./pages/LandingPage.jsx";
import TermsPage from "./pages/TermsPage.jsx";
import DashboardPage from "./pages/DashboardPage.jsx";
import TutorDashboardPage from "./pages/TutorDashboardPage.jsx";
import BrowseSlotsPage from "./pages/BrowseSlotsPage.jsx";
import TutorAvailabilityPage from "./pages/TutorAvailabilityPage.jsx";
import AdminSlotsPage from "./pages/AdminSlotsPage.jsx";
import ProfilePage from "./pages/ProfilePage.jsx";
import AppLayout from "./components/layout/AppLayout.jsx";
import ProtectedRoute from "./routes/ProtectedRoute.jsx";
import PublicOnlyRoute from "./routes/PublicOnlyRoute.jsx";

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

      {/* everything inside here gets the navbar and footer */}
      <Route element={<AppLayout />}>
        {/* public */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/terms" element={<TermsPage />} />

        {/* any logged-in user */}
        <Route element={<ProtectedRoute />}>
          <Route path="/profile" element={<ProfilePage />} />
        </Route>

        {/* student only */}
        <Route element={<ProtectedRoute roles={["student"]} />}>
          <Route
            path="/dashboard"
            element={<DashboardPage title="Student Dashboard" />}
          />
          <Route path="/slots" element={<BrowseSlotsPage />} />
        </Route>

        {/* tutor only */}
        <Route element={<ProtectedRoute roles={["tutor"]} />}>
          <Route path="/tutor/dashboard" element={<TutorDashboardPage />} />
          <Route path="/tutor/availability" element={<TutorAvailabilityPage />} />
        </Route>

        {/* admin only */}
        <Route element={<ProtectedRoute roles={["admin"]} />}>
          <Route
            path="/admin/dashboard"
            element={<DashboardPage title="Admin Dashboard" />}
          />
          <Route path="/admin/slots" element={<AdminSlotsPage />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}