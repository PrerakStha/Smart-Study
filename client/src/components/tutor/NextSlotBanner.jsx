import { formatSlotDate } from "../../utils/dateHelpers.js";

export default function NextSlotBanner({ slot }) {
  if (!slot) {
    return (
      <div className="next-banner empty">
        You have no upcoming slots. Add some so students can book you.
      </div>
    );
  }

  return (
    <div className="next-banner">
      <strong>Next slot:</strong> {formatSlotDate(slot.date)}, {slot.startTime} -{" "}
      {slot.endTime}
      <span className={slot.isBooked ? "pill booked" : "pill free"}>
        {slot.isBooked ? "Booked" : "Available"}
      </span>
    </div>
  );
}