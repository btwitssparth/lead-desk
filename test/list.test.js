import { test } from 'node:test';
import assert from 'node:assert/strict';
import { startTestServer, addUser } from './helpers.js';

test('leads list uses the same number of queries however many leads there are', async (t) => {
  const app = await startTestServer();
  t.after(app.close);
  addUser(app.db, { id: 1, role: 'admin', team: 'sales' });
  for (let i = 1; i <= 20; i++) {
    app.db.prepare("INSERT INTO leads (id, name, email, message, owner_id) VALUES (?, 'A', 'a@mail.example', 'Hi', 1)").run(i);
  }
  app.db.prepare("INSERT INTO notes (lead_id, author_id, body) VALUES (1, 1, 'x'), (1, 1, 'y')").run();

  // Count every query the API sends to the database.
  let queries = 0;
  const prepare = app.db.prepare.bind(app.db);
  app.db.prepare = (sql) => {
    const statement = prepare(sql);
    return {
      get: (...args) => (queries++, statement.get(...args)),
      all: (...args) => (queries++, statement.all(...args)),
    };
  };

  const res = await app.request('/api/leads', { userId: 1 });
  assert.equal(queries, 2); // signed-in user + list
  assert.equal(res.body.length, 20);
  const lead = res.body.find((l) => l.id === 1);
  assert.equal(lead.notes_count, 2);
  assert.equal(lead.owner_name, 'User 1');
});