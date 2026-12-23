import { test } from 'node:test';
import assert from 'node:assert/strict';
import { copyFileSync, mkdtempSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { openDb, migrate } from '../server/db.js';

test('notes written before the content column keep their text', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'migrations-'));
  t.after(() => rmSync(dir, { recursive: true }));
  for (const file of readdirSync('server/migrations').filter((f) => f < '003')) {
    copyFileSync(join('server/migrations', file), join(dir, file));
  }
  const db = openDb();
  migrate(db, dir); // the schema before the content column
  db.exec(`
    INSERT INTO users (id, name, email, role, team) VALUES (1, 'U', 'u@test.example', 'admin', 'sales');
    INSERT INTO leads (id, name, email, message) VALUES (1, 'A', 'a@mail.example', 'Hi');
    INSERT INTO notes (lead_id, author_id, body) VALUES (1, 1, 'Called the client');
  `);

  migrate(db);

  assert.equal(db.prepare('SELECT content FROM notes').get().content, 'Called the client');
});