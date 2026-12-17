import assert from 'node:assert/strict';
import { test } from 'node:test';

import { systemForCode } from './systems';

test('maps common codes to the system a driver would recognise', () => {
  const cases: [string, string][] = [
    ['P0420', 'catalyst'],
    ['P0430', 'catalyst'],
    ['P2002', 'dpf'],
    ['P2463', 'dpf'],
    ['P0401', 'emissions'],
    ['P0455', 'emissions'],
    ['P20EE', 'emissions'],
    ['P0217', 'cooling'],
    ['P0128', 'cooling'],
    ['P0480', 'cooling'],
    ['P0087', 'fuel'],
    ['P0171', 'fuel'],
    ['P0300', 'ignition'],
    ['P0302', 'ignition'],
    ['P0380', 'ignition'],
    ['P0335', 'sensors'],
    ['P0101', 'sensors'],
    ['P0133', 'sensors'],
    ['P0562', 'electrical'],
    ['P0606', 'electrical'],
    ['U0100', 'electrical'],
    ['P0700', 'transmission'],
    ['C0035', 'brakes'],
    ['P0A80', 'hybrid'],
    ['P0016', 'engine'],
    ['P0299', 'engine'],
    ['P1234', 'engine'],
  ];
  for (const [code, system] of cases) assert.equal(systemForCode(code), system, code);
});
