import assert from 'node:assert/strict';
import { test } from 'node:test';

import { ALL_CODES } from '../data/codes';
import { URGENCY_LABELS } from './codes';
import { FAILURE_SCENARIOS, SCENARIOS, createSimulatedAdapter } from './obd/simulator';
import {
  codeAdvice,
  codeUrgencyInScan,
  NO_CODES_REASON,
  overallStatus,
  scanCoverage,
  sortByUrgency,
  STATUS_TEXT,
  verdictReason,
} from './status';

test('a scan with no codes is ok', () => {
  assert.equal(overallStatus({ codes: [] }), 'ok');
});

test('no verdict tells the driver the car is safe to drive', () => {
  for (const text of Object.values(STATUS_TEXT)) assert.doesNotMatch(text, /vazhdosh të ngasësh/);
  assert.notEqual(STATUS_TEXT.ok, STATUS_TEXT.monitor);
  assert.match(STATUS_TEXT.ok, /sistemet e kontrolluara/);
});

test('every result says what was not checked', () => {
  assert.ok(scanCoverage().notChecked.length > 0);
  assert.ok(scanCoverage().notChecked.some((s) => s.startsWith('ABS')));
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
  assert.equal(verdictReason({ codes: [] }), NO_CODES_REASON);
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

test('a code page never contradicts the scan it was opened from', () => {
  const misfire = SCENARIOS.find((s) => s.id === 'misfire')!;
  const hot = SCENARIOS.find((s) => s.id === 'overheating')!;
  for (const scan of [misfire, hot]) {
    assert.equal(overallStatus(scan), 'stop');
    for (const code of scan.codes) assert.equal(codeAdvice(code, scan).urgency, 'stop', code);
  }
  assert.match(codeAdvice('P0302').text, /pulson, ndalo menjëherë/);
  assert.match(codeAdvice('P1234').text, /Nuk e dimë/);
});

test('no code page promises that driving is safe', () => {
  for (const { code } of ALL_CODES) assert.doesNotMatch(codeAdvice(code).text, /sigurt të ngasësh|Mund të ngasësh/);
  for (const label of Object.values(URGENCY_LABELS)) assert.doesNotMatch(label, /vazhdosh të ngasësh/);
});

test('only cars with a drive battery hear that it was not checked', () => {
  assert.ok(!scanCoverage('diesel').notChecked.some((s) => s.startsWith('bateria')));
  assert.ok(scanCoverage('hybrid').notChecked.some((s) => s.startsWith('bateria')));
});

test('a cancelled scan stops and returns no result', async () => {
  const controller = new AbortController();
  const steps: string[] = [];
  const scan = createSimulatedAdapter(SCENARIOS[0], 0).scan((s) => {
    steps.push(s);
    controller.abort();
  }, controller.signal);
  await assert.rejects(scan, { reason: 'cancelled' });
  assert.equal(steps.length, 1);
});

test('failed scans say why', async () => {
  for (const scenario of FAILURE_SCENARIOS) {
    await assert.rejects(createSimulatedAdapter(scenario, 0).scan(() => {}), { reason: scenario.failsAt!.reason });
  }
});
