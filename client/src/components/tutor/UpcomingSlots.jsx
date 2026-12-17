import { Link } from "react-router-dom";
import { formatSlotDate } from "../../utils/dateHelpers.js";

export default function UpcomingSlots({ slots }) {
  const nextFive = slots.slice(0, 5);

  return (
    <section className="upcoming">
      <div className="upcoming-header">
        <h2>Upcoming slots</h2>
        <Link to="/tutor/availability">Manage all</Link>
      </div>

      {nextFive.length === 0 ? (
        <p className="muted">Nothing scheduled yet.</p>
      ) : (
        <ul className="upcoming-list">
          {nextFive.map((slot) => (
            <li key={slot._id}>
              <span>{formatSlotDate(slot.date)}</span>
              <span>
                {slot.startTime} - {slot.endTime}
              </span>
              <span className={slot.isBooked ? "pill booked" : "pill free"}>
                {slot.isBooked ? "Booked" : "Available"}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}