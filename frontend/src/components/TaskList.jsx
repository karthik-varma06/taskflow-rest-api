import React from 'react';

function badgeClass(status) {
  if (status === 'COMPLETED') return 'badge badge-success';
  if (status === 'IN_PROGRESS') return 'badge badge-warning';
  return 'badge badge-neutral';
}

function statusLabel(status) {
  if (status === 'IN_PROGRESS') return 'In Progress';
  if (status === 'COMPLETED') return 'Completed';
  return 'Pending';
}

function priorityLabel(priority) {
  if (priority === 'HIGH') return 'High';
  if (priority === 'MEDIUM') return 'Medium';
  return 'Low';
}

export default function TaskList({ tasks, onEdit, onDelete, currentUser }) {
  return (
    <section className="card list-card">
      <div className="section-title-row">
        <div>
          <h2>Tasks</h2>
          <p>Manage your tasks here.</p>
        </div>
        <span className="muted-pill">{tasks.length} {tasks.length === 1 ? 'item' : 'items'}</span>
      </div>

      <div className="task-list">
        {tasks.length ? (
          tasks.map((task) => (
            <article key={task.id} className="task-item">
              <div className="task-item-head">
                <div>
                  <h3>{task.title}</h3>
                  <p className="task-meta">
                    {task.owner_name ? `By ${task.owner_name}` : currentUser?.name}
                    {task.due_date ? ` · Due ${String(task.due_date).slice(0, 10)}` : ''}
                  </p>
                </div>
                <span className={badgeClass(task.status)}>{statusLabel(task.status)}</span>
              </div>

              {task.description ? <p className="task-description">{task.description}</p> : null}

              <div className="task-footer">
                <span className="priority-pill">
                  Priority: {priorityLabel(task.priority)}
                </span>
                <div className="task-actions">
                  <button type="button" className="btn btn-soft" onClick={() => onEdit(task)}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                    </svg>
                    Edit
                  </button>
                  <button type="button" className="btn btn-danger" onClick={() => onDelete(task)}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="3 6 5 6 21 6" />
                      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                    </svg>
                    Delete
                  </button>
                </div>
              </div>
            </article>
          ))
        ) : (
          <div className="empty-state">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="var(--muted)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginBottom: 12 }}>
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="16" y1="13" x2="8" y2="13" />
              <line x1="16" y1="17" x2="8" y2="17" />
            </svg>
            <h3>No tasks yet</h3>
            <p>Create your first task to get started.</p>
          </div>
        )}
      </div>
    </section>
  );
}
