// Simple entrypoint so you can run `node server.js` from the backend folder
// This delegates to the actual app code in src/server.js

try {
  require('./src/server');
} catch (err) {
  // Provide a clearer error message if the src file is missing
  // eslint-disable-next-line no-console
  console.error('Failed to start server from backend/server.js:', err.message);
  process.exit(1);
}
