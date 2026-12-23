import { test } from 'node:test';
import assert from 'node:assert/strict';
import { copyFileSync, mkdtempSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { openDb, migrate } from '../server/db.js';
import { startTestServer } from './helpers.js';

test('tapping Send twice creates one lead and one email', async (t) => {
  const app = await startTestServer();
  t.after(app.close);
  const body = { name: 'A', email: 'a@mail.example', message: 'Hi', submission_id: 'abc' };
  const send = () => app.request('/api/leads', { method: 'POST', body });

  const [first, second] = await Promise.all([send(), send()]);

  assert.equal(first.body.id, second.body.id);
  assert.equal(app.db.prepare('SELECT COUNT(*) AS n FROM leads').get().n, 1);
  assert.equal(app.db.prepare('SELECT COUNT(*) AS n FROM outbox').get().n, 1);
});

test('migrations apply to a database that already has duplicates', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'migrations-'));
  t.after(() => rmSync(dir, { recursive: true }));
  for (const file of readdirSync('server/migrations').filter((f) => f < '004')) {
    copyFileSync(join('server/migrations', file), join(dir, file));
  }
  const db = openDb();
  migrate(db, dir); // the schema production has today
  const insert = db.prepare("INSERT INTO leads (name, email, message, submission_id) VALUES ('A', 'a@mail.example', 'Hi', 'abc')");
  insert.run();
  insert.run();

  migrate(db);

  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM leads').get().n, 2); // nothing deleted
  assert.throws(() => insert.run(), /UNIQUE/);
});