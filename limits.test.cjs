const test = require('node:test');
const assert = require('node:assert/strict');
require('./limits.js');
const { check, message, models } = globalThis.Gate;
const chair = ['70', '100', '110'];
const leg = { confirmed: true, route: 'Example leg', carrier: 'Qantas', before: 'Dash 8', after: 'B737' };

test('A wider B737 still introduces a height conflict', () => {
  assert.deepEqual(check(chair, leg), {
    old: { limits: [85, 130, 115], margins: [15, 30, 5], status: 'within' },
    current: { limits: [100, 84, 125], margins: [30, -16, 15], status: 'over' }
  });
  const note = message(chair, leg);
  assert.match(note, /Example leg/);
  assert.match(note, /height limit by 16 cm/);
  assert.match(note, /100 × 84 × 125 cm/);
});

test('Reversing the swap clears only the dimensional conflict', () => {
  const reverse = { ...leg, before: leg.after, after: leg.before };
  assert.deepEqual(check(chair, reverse).current, check(chair, leg).old);
  assert.doesNotMatch(message(chair, reverse), /exceeds|approved/i);
});

test('All supported limits include equality', () => {
  for (const [after, limits] of Object.entries(models)) {
    const { current } = check(limits.map(String), { ...leg, after });
    assert.equal(current.status, 'within');
    assert.deepEqual(current.margins, [0, 0, 0]);
  }
});

test('Blank or invalid measurements never become zero', () => {
  for (const invalid of ['', ' ', null, undefined, '0', '-10', '1e2', '84cm', 'NaN', 'Infinity']) {
    const { current } = check(['70', invalid, '110'], leg);
    assert.equal(current.status, 'unknown');
    assert.deepEqual(current.margins, [30, null, 15]);
  }
  assert.equal(check([], leg).current.status, 'unknown');
});

test('Missing measurements do not conceal other conflicts', () => {
  const dims = ['100.1', '84,5', ''];
  const { current } = check(dims, leg);
  assert.deepEqual(current.margins, [-0.1, -0.5, null]);
  assert.equal(current.status, 'over');
  assert.match(message(dims, leg), /width limit by 0.1 cm/);
  assert.match(message(dims, leg), /height limit by 0.5 cm/);
  assert.match(message(dims, leg), /length unconfirmed/);
});

test('Unknown aircraft or carrier never inherits a limit', () => {
  const unknown = { limits: [null, null, null], margins: [null, null, null], status: 'unknown' };
  for (const after of ['', 'Other', 'constructor', 'A320']) {
    const result = check(chair, { ...leg, after });
    assert.deepEqual(result.current, unknown);
    assert.equal(result.old.status, 'within');
  }
  for (const carrier of ['', 'Other', 'Qantas partner']) {
    assert.deepEqual(check(chair, { ...leg, carrier }), { old: unknown, current: unknown });
    assert.doesNotMatch(message(chair, { ...leg, carrier }), /Table 1|exceeds/);
  }
  assert.equal(check(chair, { ...leg, before: '' }).current.status, 'over');
});

test('The operator and aircraft alone cannot establish applicability', () => {
  for (const carrier of ['Qantas', 'QantasLink']) {
    for (const confirmed of [false, undefined]) {
      const flight = { ...leg, carrier, confirmed };
      assert.equal(check(chair, flight).current.status, 'unknown');
      assert.doesNotMatch(message(chair, flight), /Table 1|exceeds/);
    }
  }
});
