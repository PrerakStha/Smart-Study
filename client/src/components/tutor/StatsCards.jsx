export default function StatsCards({ stats }) {
  const items = [
    { label: "Total slots", value: stats.total },
    { label: "Upcoming slots", value: stats.upcoming },
    { label: "Open to book", value: stats.available },
    { label: "Booked", value: stats.booked },
  ];

  return (
    <div className="stats-grid">
      {items.map((item) => (
        <div className="stat-card" key={item.label}>
          <span className="stat-value">{item.value}</span>
          <span className="stat-label">{item.label}</span>
        </div>
      ))}
    </div>
  );
}