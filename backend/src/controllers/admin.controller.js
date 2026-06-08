const pool = require('../config/db');
const ApiError = require('../utils/apiError');
const asyncHandler = require('../utils/asyncHandler');

const listUsers = asyncHandler(async (_req, res) => {
  const result = await pool.query(
    `SELECT id, name, email, role, is_active, created_at, updated_at
     FROM users
     ORDER BY created_at DESC`
  );

  res.status(200).json({
    success: true,
    users: result.rows,
  });
});

const deleteUser = asyncHandler(async (req, res) => {
  if (req.user.id === req.params.id) {
    throw new ApiError(400, 'Admins cannot delete their own account from here');
  }

  const result = await pool.query('DELETE FROM users WHERE id = $1 RETURNING id, name, email', [req.params.id]);

  if (!result.rows[0]) {
    throw new ApiError(404, 'User not found');
  }

  res.status(200).json({
    success: true,
    message: 'User deleted successfully',
  });
});

module.exports = {
  listUsers,
  deleteUser,
};
