import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { getSlots } from "../api/availabilityService.js";
import { todayString } from "../utils/dateHelpers.js";
import StatsCards from "../components/tutor/StatsCards.jsx";
import NextSlotBanner from "../components/tutor/NextSlotBanner.jsx";
import UpcomingSlots from "../components/tutor/UpcomingSlots.jsx";

export default function TutorDashboardPage() {
  const { user } = useAuth();
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getSlots()
      .then(setSlots)
      .catch((err) =>
        setError(err.response?.data?.message || "Could not load your slots"),
      )
      .finally(() => setLoading(false));
  }, []);

  // the server returns the tutor's own slots sorted by date and time
  const today = todayString();
  const upcoming = slots.filter((s) => s.date >= today);

  const stats = {
    total: slots.length,
    upcoming: upcoming.length,
    available: upcoming.filter((s) => !s.isBooked).length,
    booked: slots.filter((s) => s.isBooked).length,
  };

  return (
    <div className="page">
      <h1>Tutor Dashboard</h1>
      <p className="muted">Welcome back, {user.name}</p>

      {error && <p className="error">{error}</p>}

      {loading ? (
        <p className="muted">Loading...</p>
      ) : (
        <>
          <NextSlotBanner slot={upcoming[0]} />
          <StatsCards stats={stats} />

          <div className="quick-actions">
            <Link to="/tutor/availability" className="btn-primary">
              Manage availability
            </Link>
            <Link to="/profile" className="btn-outline-link">
              Edit profile
            </Link>
          </div>

          <UpcomingSlots slots={upcoming} />
        </>
      )}
    </div>
  );
}