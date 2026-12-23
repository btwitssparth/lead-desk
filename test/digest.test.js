import { test } from 'node:test';
import assert from 'node:assert/strict';
import { digestWindow } from '../server/lib/digest.js';

process.env.TZ = 'UTC'; // same as Lambda

test('digest covers the full IST day on a UTC server', () => {
  const { start, end } = digestWindow(new Date('2026-12-23T03:30:00Z')); // 9 AM IST
  assert.equal(start.toISOString(), '2026-12-21T18:30:00.000Z');
  assert.equal(end.toISOString(), '2026-12-22T18:29:59.999Z');
});