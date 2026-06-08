require('dotenv').config();

const pool = require('../src/config/db');
const { hashPassword } = require('../src/utils/password');

async function createAdmin() {
  const [, , nameArg, emailArg, passwordArg] = process.argv;

  const name = (nameArg || process.env.ADMIN_NAME || 'Admin').trim();
  const email = (emailArg || process.env.ADMIN_EMAIL || 'admin@taskflow.com').trim().toLowerCase();
  const password = passwordArg || process.env.ADMIN_PASSWORD;

  if (!password) {
    console.error('Missing admin password.');
    console.error('Usage: node scripts/create-admin.js "Admin Name" "admin@email.com" "StrongPassword123!"');
    process.exit(1);
  }

  try {
    const existing = await pool.query('SELECT id FROM users WHERE email = $1', [email]);

    if (existing.rows.length > 0) {
      await pool.query(
        `UPDATE users
         SET name = $1,
             password_hash = $2,
             role = 'ADMIN',
             is_active = true,
             updated_at = NOW()
         WHERE email = $3`,
        [name, await hashPassword(password), email]
      );
      console.log(`Updated existing user to ADMIN: ${email}`);
    } else {
      await pool.query(
        `INSERT INTO users (name, email, password_hash, role, is_active)
         VALUES ($1, $2, $3, 'ADMIN', true)`,
        [name, email, await hashPassword(password)]
      );
      console.log(`Created admin user: ${email}`);
    }
  } catch (error) {
    console.error('Failed to create admin:', error.message);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

createAdmin();
