import assert from 'node:assert/strict';
import { test } from 'node:test';

import { ALL_CODES } from './codes';
import { formatPrice, repairFor, REPAIRS, totalPrice } from './repairs';

test('every code in the database has a repair guide', () => {
  for (const { code } of ALL_CODES) assert.ok(repairFor(code), `no repair guide for ${code}`);
});

test('every repair guide belongs to a code in the database', () => {
  const known = new Set(ALL_CODES.map((c) => c.code));
  for (const code of Object.keys(REPAIRS)) assert.ok(known.has(code), `unknown code ${code}`);
});

test('price ranges are sane and guides are complete', () => {
  for (const { code } of ALL_CODES) {
    const g = repairFor(code)!;
    for (const range of [g.partsPrice, g.labourPrice]) {
      assert.ok(range.min >= 0 && range.min <= range.max, `bad range for ${code}`);
    }
    assert.ok(g.checkFirst.length > 0, `no checks for ${code}`);
    assert.ok(g.sayToMechanic && g.ifIgnored && g.likelyFix, `missing text for ${code}`);
  }
});

test('formats totals', () => {
  assert.equal(formatPrice(totalPrice(repairFor('P0101')!)), '50–175 €');
  assert.equal(formatPrice(totalPrice(repairFor('P2463')!)), '30–80 €');
  assert.equal(formatPrice({ min: 1000, max: 1500 }), '1.000–1.500 €');
});
