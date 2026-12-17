const points = [
  "Find tutors by subject, price and time",
  "Book a slot in a few clicks",
  "Join live video sessions in your browser",
];

export default function AuthSidePanel() {
  return (
    <aside className="auth-left">
      <div className="auth-brand">
        <div className="auth-brand-mark">T</div>
        <span className="auth-brand-name">Tuto</span>
      </div>

      <div>
        <h1 className="auth-headline">
          Book a tutor. Meet face to face online.
        </h1>
        <ul className="auth-points">
          {points.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
      </div>

      <p className="auth-footnote">Tuto &nbsp;|&nbsp; Learn face to face, online</p>
    </aside>
  );
}