require('dotenv').config();
const app = require('./app');
const initializeDatabase = require('./config/initDb');

const PORT = process.env.PORT || 5001;

async function start() {
  await initializeDatabase();

  const server = app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.error(`Port ${PORT} is already in use. Please free it or set a different PORT in .env`);
      process.exit(1);
    }
    throw err;
  });
}

start().catch((error) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});
