import React from 'react';

export default function UserPanel({ users, onDeleteUser, currentUserId }) {
  return (
    <section className="card admin-card">
      <div className="section-title-row">
        <div>
          <h2>User Management</h2>
          <p>Admin access — manage all registered users.</p>
        </div>
        <span className="muted-pill">{users.length} {users.length === 1 ? 'user' : 'users'}</span>
      </div>

      <div className="user-table">
        {users.length ? (
          users.map((user) => (
            <div key={user.id} className="user-row">
              <div>
                <strong>{user.name}</strong>
                <p>{user.email}</p>
              </div>
              <div className="user-row-actions">
                <span className="badge badge-neutral">{user.role}</span>
                {user.id !== currentUserId ? (
                  <button className="btn btn-danger" onClick={() => onDeleteUser(user)}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="3 6 5 6 21 6" />
                      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                    </svg>
                    Delete
                  </button>
                ) : (
                  <span className="self-note">You</span>
                )}
              </div>
            </div>
          ))
        ) : (
          <div className="empty-state compact">
            <h3>No users found</h3>
          </div>
        )}
      </div>
    </section>
  );
}
