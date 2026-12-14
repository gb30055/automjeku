import assert from 'node:assert/strict';
import { test } from 'node:test';

import { ALL_CODES } from '../data/codes';
import { isValidCode, lookupCode, normalizeCode } from './codes';

test('normalizes user input', () => {
  assert.equal(normalizeCode(' p0-420 '), 'P0420');
});

test('validates code format', () => {
  assert.ok(isValidCode('P0420'));
  assert.ok(isValidCode('p20ee'));
  assert.ok(!isValidCode('X0420'));
  assert.ok(!isValidCode('P042'));
  assert.ok(!isValidCode('P4420'));
});

test('finds codes in the database', () => {
  const result = lookupCode('p0420');
  assert.equal(result?.entry?.code, 'P0420');
  assert.equal(result?.manufacturerSpecific, false);
});

test('describes unknown codes from their structure', () => {
  const result = lookupCode('P1234');
  assert.equal(result?.entry, undefined);
  assert.equal(result?.manufacturerSpecific, true);
  assert.equal(result?.subsystem, 'Matja e karburantit dhe e ajrit (injektorët)');
});

test('database entries are valid and unique', () => {
  const seen = new Set<string>();
  for (const entry of ALL_CODES) {
    assert.ok(isValidCode(entry.code), `invalid code ${entry.code}`);
    assert.ok(!seen.has(entry.code), `duplicate code ${entry.code}`);
    assert.ok(entry.causes.length > 0, `no causes for ${entry.code}`);
    assert.ok(entry.askMechanic.length > 0, `no mechanic questions for ${entry.code}`);
    seen.add(entry.code);
  }
});
