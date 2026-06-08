import React, { useEffect, useState } from 'react';

const initialForm = {
  title: '',
  description: '',
  status: 'PENDING',
  priority: 'MEDIUM',
  due_date: '',
};

export default function TaskForm({ editingTask, onCancelEdit, onSubmit, loading }) {
  const [form, setForm] = useState(initialForm);

  useEffect(() => {
    if (editingTask) {
      setForm({
        title: editingTask.title || '',
        description: editingTask.description || '',
        status: editingTask.status || 'PENDING',
        priority: editingTask.priority || 'MEDIUM',
        due_date: editingTask.due_date ? String(editingTask.due_date).slice(0, 10) : '',
      });
    } else {
      setForm(initialForm);
    }
  }, [editingTask]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    await onSubmit(form, () => setForm(initialForm));
  };

  return (
    <>
      <div className="section-title-row">
        <div>
          <h2>{editingTask ? 'Edit task' : 'Create task'}</h2>
          <p>{editingTask ? 'Update the task details below.' : 'Fill in the details to create a new task.'}</p>
        </div>

        {onCancelEdit ? (
          <button className="btn btn-ghost" type="button" onClick={onCancelEdit}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
            {editingTask ? 'Cancel' : 'Close'}
          </button>
        ) : null}
      </div>

      <form className="task-form" onSubmit={handleSubmit}>
        <label>
          Title
          <input
            name="title"
            value={form.title}
            onChange={handleChange}
            placeholder="Enter task title..."
            required
          />
        </label>

        <label>
          Description
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            placeholder="Add a description (optional)..."
            rows="3"
          />
        </label>

        <div className="form-grid-two">
          <label>
            Status
            <select name="status" value={form.status} onChange={handleChange}>
              <option value="PENDING">Pending</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="COMPLETED">Completed</option>
            </select>
          </label>

          <label>
            Priority
            <select name="priority" value={form.priority} onChange={handleChange}>
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
            </select>
          </label>
        </div>

        <label>
          Due date
          <input type="date" name="due_date" value={form.due_date} onChange={handleChange} />
        </label>

        <button className="btn btn-primary full-width" type="submit" disabled={loading}>
          {loading ? (
            <>
              <span className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }} />
              Saving...
            </>
          ) : editingTask ? (
            'Update task'
          ) : (
            'Create task'
          )}
        </button>
      </form>
    </>
  );
}
