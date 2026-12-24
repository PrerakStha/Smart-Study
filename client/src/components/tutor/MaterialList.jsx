import { useState } from 'react';
import { MATERIAL_TYPES } from './materialTypes';

export default function MaterialList({ materials, loading, onDelete }) {
  const [filter, setFilter] = useState('All');
  const shown = materials.filter((m) => filter === 'All' || m.type === filter);

  return (
    <section className="tm-card">
      <div className="tm-head">
        <h2>Uploaded materials</h2>
        <select aria-label="Filter by type" value={filter} onChange={(e) => setFilter(e.target.value)}>
          {['All', ...MATERIAL_TYPES].map((t) => <option key={t}>{t}</option>)}
        </select>
      </div>
      {loading && <p className="tm-muted">Loading materials…</p>}

      {!loading && shown.length === 0 && (
        <p className="tm-muted">Nothing here yet. Add material using the form.</p>
      )}
      <ul>
        {shown.map((m) => (
          <li key={m.id}>
            <div>
              <strong>{m.title}</strong>
              <p className="tm-muted">{m.type} in {m.subject}, {new Date(m.createdAt).toLocaleDateString()}</p>
              {m.description && <p>{m.description}</p>}
              {m.fileName && (m.fileUrl
                ? <a href={m.fileUrl} target="_blank" rel="noreferrer">{m.fileName}</a>
                : <span className="tm-muted">{m.fileName}</span>)}
            </div>
            <button className="tm-danger" onClick={() => window.confirm(`Delete “${m.title}”?`) && onDelete(m.id)}>
              Delete

            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}