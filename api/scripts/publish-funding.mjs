// Publie le répertoire des bourses sur le Worker, sans republier l’app.
// Usage : API_URL=https://these-api.<compte>.workers.dev ADMIN_TOKEN=... npm run funding:publish
import { readFileSync } from 'node:fs';

const { API_URL, ADMIN_TOKEN } = process.env;
if (!API_URL || !ADMIN_TOKEN) {
  console.error('Définis API_URL et ADMIN_TOKEN.');
  process.exit(1);
}
const file = new URL('../../app/src/content/funding.json', import.meta.url);
const items = JSON.parse(readFileSync(file, 'utf8'));
const res = await fetch(`${API_URL.replace(/\/+$/, '')}/admin/funding`, {
  method: 'PUT',
  headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${ADMIN_TOKEN}` },
  body: JSON.stringify(items),
});
console.log(res.status, await res.text());
if (!res.ok) process.exit(1);
