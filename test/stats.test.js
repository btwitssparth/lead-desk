import { test } from 'node:test';
import assert from 'node:assert/strict';
import { startTestServer } from './helpers.js';

test('leads today is the same on every copy of the API', async (t) => {
  const a = await startTestServer();
  t.after(a.close);
  const b = await startTestServer({ db: a.db }); // second copy, same database
  t.after(b.close);

  await a.request('/api/leads', { method: 'POST', body: { name: 'A', email: 'a@mail.example', message: 'Hi' } });
  const res = await b.request('/api/stats');
  assert.equal(res.body.leadsToday, 1);
});

test('leads today starts at midnight IST', async (t) => {
  const app = await startTestServer({ clock: () => new Date('2026-12-23T04:00:00Z') });
  t.after(app.close);
  const insert = app.db.prepare(
    "INSERT INTO leads (name, email, message, created_at) VALUES ('A', 'a@mail.example', 'Hi', ?)",
  );
  insert.run('2026-12-22T18:00:00.000Z'); // 11:30 PM IST yesterday
  insert.run('2026-12-22T19:00:00.000Z'); // 12:30 AM IST today

  const res = await app.request('/api/stats');
  assert.equal(res.body.leadsToday, 1);
});