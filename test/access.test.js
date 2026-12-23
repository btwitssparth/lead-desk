import { test } from 'node:test';
import assert from 'node:assert/strict';
import { startTestServer, addUser } from './helpers.js';

test('a manager can only reach leads of their own team', async (t) => {
  const app = await startTestServer();
  t.after(app.close);
  addUser(app.db, { id: 1, role: 'manager', team: 'sales' });
  app.db.exec(`
    INSERT INTO leads (id, name, email, message, team) VALUES (1, 'S', 's@mail.example', 'Hi', 'sales');
    INSERT INTO leads (id, name, email, message, team) VALUES (2, 'A', 'a@mail.example', 'Hi', 'accounts');
  `);

  const list = await app.request('/api/leads', { userId: 1 });
  assert.deepEqual(list.body.map((l) => l.id), [1]);

  const own = await app.request('/api/leads/1', { userId: 1 });
  assert.equal(own.status, 200);

  const other = await app.request('/api/leads/2', { userId: 1 });
  assert.equal(other.status, 404);

  const note = await app.request('/api/leads/2/notes', { method: 'POST', userId: 1, body: { text: 'x' } });
  assert.equal(note.status, 404);
});