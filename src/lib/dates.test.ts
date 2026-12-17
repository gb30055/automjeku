import assert from 'node:assert/strict';
import { test } from 'node:test';

import { formatDay, formatDayTime, formatMonth } from './dates';

test('formats dates in Albanian', () => {
  const iso = new Date(2026, 11, 7, 9, 5).toISOString();
  assert.equal(formatDay(iso), '7 dhjetor');
  assert.equal(formatDayTime(iso), '7 dhjetor, 09:05');
  assert.equal(formatMonth(iso), 'Dhjetor 2026');
});
