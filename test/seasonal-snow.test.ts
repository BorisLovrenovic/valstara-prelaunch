import assert from 'node:assert/strict';
import test from 'node:test';

import {
  snowFlakes,
  snowFlakesPerGutter,
  snowSeason,
} from '../src/server/content/seasonal-snow.ts';

// Founder decision 2026-12-13: /me snows from 1 December to 6 January, in the
// side gutters only. The page passes its clock; these dates are fixed.

test('the snow season runs from 1 December to 6 January, in UTC', () => {
  for (const [instant, expected] of [
    ['2026-11-30T23:59:59.999Z', false],
    ['2026-12-01T00:00:00.000Z', true],
    ['2026-12-25T12:00:00.000Z', true],
    ['2026-12-31T23:59:59.999Z', true],
    ['2027-01-01T00:00:00.000Z', true],
    ['2027-01-06T23:59:59.999Z', true],
    ['2027-01-07T00:00:00.000Z', false],
    ['2027-06-15T12:00:00.000Z', false],
  ] as const) {
    assert.equal(snowSeason(new Date(instant)), expected, instant);
  }
});

test('each gutter draws the same flakes every time, within their ranges, and the two gutters differ', () => {
  const left = snowFlakes(0);
  const right = snowFlakes(1);
  assert.equal(left.length, snowFlakesPerGutter);
  assert.deepEqual(snowFlakes(0), left);
  assert.notDeepEqual(left, right);
  for (const flake of [...left, ...right]) {
    for (const value of [flake.x, flake.delay, flake.y]) {
      assert.ok(value >= 0 && value < 1, `${value}`);
    }
    assert.ok(flake.size >= 0.5 && flake.size <= 1, `${flake.size}`);
    assert.ok(flake.speed >= 0.75 && flake.speed <= 1.25, `${flake.speed}`);
  }
  // Spread across the gutter, not bunched: every fifth of it holds a flake.
  for (let fifth = 0; fifth < 5; fifth += 1) {
    assert.ok(
      left.some(({ x }) => x >= fifth / 5 && x < (fifth + 1) / 5),
      `fifth ${fifth}`,
    );
  }
  assert.deepEqual(snowFlakes(0, 0), []);
  assert.throws(() => snowFlakes(0, -1), RangeError);
  assert.throws(() => snowFlakes(0, 1.5), RangeError);
});
