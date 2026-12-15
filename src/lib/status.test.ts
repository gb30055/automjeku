import assert from 'node:assert/strict';
import { test } from 'node:test';

import { ALL_CODES } from '../data/codes';
import { SCENARIOS, createSimulatedAdapter } from './obd/simulator';
import { overallStatus, sortByUrgency } from './status';

test('a scan with no codes is ok', () => {
  assert.equal(overallStatus({ codes: [] }), 'ok');
});

test('overall status is the most urgent code', () => {
  assert.equal(overallStatus({ codes: ['P0420', 'P0217'] }), 'stop');
  assert.equal(overallStatus({ codes: ['P0420'] }), 'monitor');
});

test('unknown codes count as soon', () => {
  assert.equal(overallStatus({ codes: ['P1234'] }), 'soon');
});

test('sorts most urgent first', () => {
  assert.deepEqual(sortByUrgency(['P0420', 'P0217', 'P0171']), ['P0217', 'P0171', 'P0420']);
});

test('scenario codes are in the database, except the unknown-code scenario', () => {
  const known = new Set(ALL_CODES.map((c) => c.code));
  for (const scenario of SCENARIOS.filter((s) => s.id !== 'unknown')) {
    for (const code of scenario.codes) assert.ok(known.has(code), `${scenario.id}: ${code}`);
  }
});

test('simulated adapter reports progress and returns the scenario', async () => {
  const steps: string[] = [];
  const result = await createSimulatedAdapter(SCENARIOS[1], 0).scan((s) => steps.push(s));
  assert.equal(steps.length, 4);
  assert.deepEqual(result.codes, SCENARIOS[1].codes);
  assert.equal(result.simulated, true);
});
