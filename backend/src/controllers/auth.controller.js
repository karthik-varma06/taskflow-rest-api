const pool = require('../config/db');
const ApiError = require('../utils/apiError');
const asyncHandler = require('../utils/asyncHandler');
const { hashPassword, comparePassword } = require('../utils/password');
const { signToken } = require('../utils/jwt');

function stripUser(row) {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    is_active: row.is_active,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

function buildTokenUser(user) {
  return {
    sub: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
  };
}

const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  const normalizedEmail = email.trim().toLowerCase();
  const trimmedName = name.trim();

  const exists = await pool.query('SELECT id FROM users WHERE email = $1', [normalizedEmail]);
  if (exists.rows.length) {
    throw new ApiError(409, 'User with this email already exists');
  }

  const passwordHash = await hashPassword(password);

  const result = await pool.query(
    `INSERT INTO users (name, email, password_hash, role)
     VALUES ($1, $2, $3, 'USER')
     RETURNING id, name, email, role, is_active, created_at, updated_at`,
    [trimmedName, normalizedEmail, passwordHash]
  );

  const user = result.rows[0];
  const token = signToken(buildTokenUser(user));

  res.status(201).json({
    success: true,
    message: 'User registered successfully',
    token,
    user: stripUser(user),
  });
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const normalizedEmail = email.trim().toLowerCase();

  const result = await pool.query('SELECT * FROM users WHERE email = $1', [normalizedEmail]);
  const user = result.rows[0];

  if (!user) {
    throw new ApiError(401, 'Invalid email or password');
  }

  if (!user.is_active) {
    throw new ApiError(403, 'Your account is inactive');
  }

  const passwordMatch = await comparePassword(password, user.password_hash);
  if (!passwordMatch) {
    throw new ApiError(401, 'Invalid email or password');
  }

  const token = signToken(buildTokenUser(user));

  res.status(200).json({
    success: true,
    message: 'Login successful',
    token,
    user: stripUser(user),
  });
});

const me = asyncHandler(async (req, res) => {
  const result = await pool.query(
    'SELECT id, name, email, role, is_active, created_at, updated_at FROM users WHERE id = $1',
    [req.user.id]
  );

  const user = result.rows[0];

  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  res.status(200).json({
    success: true,
    user: stripUser(user),
  });
});

module.exports = {
  register,
  login,
  me,
};