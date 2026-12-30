import assert from 'node:assert/strict';
import { test } from 'node:test';

import type { ScanResult } from './obd/types';
import { buildHistory, type Repair } from './scan';

const scan = (id: string, scannedAt: string): ScanResult => ({
  id,
  codes: [],
  milOn: false,
  readings: {},
  scannedAt,
  simulated: true,
});

test('history mixes scans and repairs, newest first', () => {
  const repair: Repair = { id: 'r', date: '2026-12-10T10:00:00Z', description: 'Sonda lambda', codes: ['P0133'] };
  const history = buildHistory([scan('b', '2026-12-12T10:00:00Z'), scan('a', '2026-12-01T10:00:00Z')], [repair]);
  assert.deepEqual(
    history.map((e) => (e.type === 'scan' ? e.scan.id : e.repair.id)),
    ['b', 'r', 'a']
  );
});
