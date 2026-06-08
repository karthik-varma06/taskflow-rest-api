const pool = require('../config/db');
const ApiError = require('../utils/apiError');
const asyncHandler = require('../utils/asyncHandler');

const taskSelect = `
  SELECT
    t.id,
    t.title,
    t.description,
    t.status,
    t.priority,
    t.due_date,
    t.user_id,
    t.created_at,
    t.updated_at,
    u.name AS owner_name,
    u.email AS owner_email
  FROM tasks t
  JOIN users u ON u.id = t.user_id
`;

function hasAccess(task, user) {
  return user.role === 'ADMIN' || task.user_id === user.id;
}

const listTasks = asyncHandler(async (req, res) => {
  let query = `${taskSelect} WHERE 1 = 1`;
  const params = [];

  if (req.user.role !== 'ADMIN') {
    params.push(req.user.id);
    query += ` AND t.user_id = $${params.length}`;
  }

  query += ' ORDER BY t.created_at DESC';

  const result = await pool.query(query, params);

  res.status(200).json({
    success: true,
    tasks: result.rows,
  });
});

const getTask = asyncHandler(async (req, res) => {
  const result = await pool.query(`${taskSelect} WHERE t.id = $1`, [req.params.id]);
  const task = result.rows[0];

  if (!task) {
    throw new ApiError(404, 'Task not found');
  }

  if (!hasAccess(task, req.user)) {
    throw new ApiError(403, 'You are not allowed to access this task');
  }

  res.status(200).json({
    success: true,
    task,
  });
});

const createTask = asyncHandler(async (req, res) => {
  const { title, description = '', status = 'PENDING', priority = 'MEDIUM', due_date = null } = req.body;

  const result = await pool.query(
    `INSERT INTO tasks (title, description, status, priority, due_date, user_id)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING id, title, description, status, priority, due_date, user_id, created_at, updated_at`,
    [title.trim(), description?.trim() || null, status, priority, due_date || null, req.user.id]
  );

  const task = result.rows[0];
  const owner = await pool.query('SELECT name, email FROM users WHERE id = $1', [req.user.id]);

  res.status(201).json({
    success: true,
    message: 'Task created successfully',
    task: {
      ...task,
      owner_name: owner.rows[0]?.name || req.user.name,
      owner_email: owner.rows[0]?.email || req.user.email,
    },
  });
});

const updateTask = asyncHandler(async (req, res) => {
  const existing = await pool.query('SELECT * FROM tasks WHERE id = $1', [req.params.id]);
  const task = existing.rows[0];

  if (!task) {
    throw new ApiError(404, 'Task not found');
  }

  if (!hasAccess(task, req.user)) {
    throw new ApiError(403, 'You are not allowed to update this task');
  }

  const fields = {
    title: req.body.title?.trim() ?? task.title,
    description: req.body.description !== undefined ? (req.body.description?.trim() || null) : task.description,
    status: req.body.status ?? task.status,
    priority: req.body.priority ?? task.priority,
    due_date: req.body.due_date !== undefined ? (req.body.due_date || null) : task.due_date,
  };

  const updated = await pool.query(
    `UPDATE tasks
     SET title = $1,
         description = $2,
         status = $3,
         priority = $4,
         due_date = $5
     WHERE id = $6
     RETURNING id, title, description, status, priority, due_date, user_id, created_at, updated_at`,
    [fields.title, fields.description, fields.status, fields.priority, fields.due_date, req.params.id]
  );

  const owner = await pool.query('SELECT name, email FROM users WHERE id = $1', [task.user_id]);

  res.status(200).json({
    success: true,
    message: 'Task updated successfully',
    task: {
      ...updated.rows[0],
      owner_name: owner.rows[0]?.name,
      owner_email: owner.rows[0]?.email,
    },
  });
});

const deleteTask = asyncHandler(async (req, res) => {
  const existing = await pool.query('SELECT * FROM tasks WHERE id = $1', [req.params.id]);
  const task = existing.rows[0];

  if (!task) {
    throw new ApiError(404, 'Task not found');
  }

  if (!hasAccess(task, req.user)) {
    throw new ApiError(403, 'You are not allowed to delete this task');
  }

  await pool.query('DELETE FROM tasks WHERE id = $1', [req.params.id]);

  res.status(200).json({
    success: true,
    message: 'Task deleted successfully',
  });
});

module.exports = {
  listTasks,
  getTask,
  createTask,
  updateTask,
  deleteTask,
};
