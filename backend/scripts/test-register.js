/* Quick script to test registration endpoint locally */
// eslint-disable-next-line import/no-extraneous-dependencies
const fetch = require('node-fetch');

async function main() {
  const email = `cli_${Date.now()}@example.com`;
  const body = { name: 'CLI Tester', email, password: 'secret12' };
  try {
    const res = await fetch('http://localhost:5000/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const text = await res.text();
    // eslint-disable-next-line no-console
    console.log('Status:', res.status);
    // eslint-disable-next-line no-console
    console.log('Body:', text);
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('Request failed:', err && err.message ? err.message : err);
  }
}

main();


