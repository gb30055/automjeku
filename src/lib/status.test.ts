import assert from 'node:assert/strict';
import { test } from 'node:test';

import { ALL_CODES } from '../data/codes';
import { SCENARIOS, createSimulatedAdapter } from './obd/simulator';
import { codeUrgencyInScan, overallStatus, sortByUrgency, verdictReason } from './status';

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

test('a flashing check-engine light or overheating means stop', () => {
  assert.equal(overallStatus({ codes: [], milFlashing: true }), 'stop');
  assert.equal(overallStatus({ codes: [], readings: { coolantTempC: 118 } }), 'stop');
});

test('the verdict reason names the most urgent problem', () => {
  assert.equal(verdictReason({ codes: [] }), 'Nuk u gjet asnjë problem.');
  assert.match(verdictReason({ codes: ['P0420', 'P0217'] }), /^Motori është mbinxehur dhe 1 problem tjetër\.$/);
});

test('clearing codes brings back only faults that were not fixed', async () => {
  const catalyst = SCENARIOS.find((s) => s.id === 'catalyst')!;
  const dpf = SCENARIOS.find((s) => s.id === 'diesel-dpf')!;
  assert.deepEqual((await createSimulatedAdapter(catalyst, 0).clearAndRescan(() => {})).codes, ['P0420']);
  const check = await createSimulatedAdapter(dpf, 0).clearAndRescan(() => {});
  assert.deepEqual(check.codes, []);
  assert.equal(check.kind, 'check');
});

test('a misfire with a flashing light is urgent', () => {
  assert.equal(codeUrgencyInScan({ milFlashing: true }, 'P0302'), 'stop');
  assert.equal(codeUrgencyInScan({ milFlashing: false }, 'P0302'), 'soon');
  assert.equal(codeUrgencyInScan({ milFlashing: true }, 'P0171'), 'soon');
});
