import React from 'react';

export default function StatCard({ title, value, note }) {
  return (
    <div className="stat-card">
      <span className="stat-title">{title}</span>
      <strong className="stat-value">{value}</strong>
      <p className="stat-note">{note}</p>
    </div>
  );
}
