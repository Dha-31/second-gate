const test = require('node:test');
const assert = require('node:assert/strict');
require('./limits.js');
const { check, message, models, changes, alternatives } = globalThis.Gate;
const chair = ['70', '100', '110'];
const leg = { domestic: true, confirmed: true, route: 'Example leg', carrier: 'Qantas', before: 'Dash 8', after: 'B737' };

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
    for (const confirmed of [false, undefined, 'true', 1]) {
      const flight = { ...leg, carrier, confirmed };
      assert.equal(check(chair, flight).current.status, 'unknown');
      assert.doesNotMatch(message(chair, flight), /Table 1|exceeds/);
    }
  }
});

test('An international leg cannot inherit domestic confirmation', () => {
  assert.equal(check(chair, {...leg, domestic: undefined}).current.status, 'unknown');
  for (const carrier of ['Qantas', 'QantasLink']) {
    const flight = { ...leg, carrier, confirmed: true, domestic: false };
    assert.equal(check(chair, flight).current.status, 'unknown');
    assert.equal(check(chair, flight).old.status, 'unknown');
    assert.deepEqual(changes(chair, flight), ['unknown', 'unknown', 'unknown']);
    assert.deepEqual(alternatives(chair, flight), []);
    assert.doesNotMatch(message(chair, flight), /Table 1|exceeds|84 cm/);
    assert.equal(check(chair, { ...flight, domestic: true }).current.status, 'over');
  }
});

test('The same B737 conflict can be new, persistent or of unknown origin', () => {
  for (const [before, label, pattern] of [
    ['Dash 8', 'new', /Height: \+30 cm to -16 cm \(new conflict\)/],
    ['A220', 'persistent', /Height: -21 cm to -16 cm \(existing conflict remains\)/],
    ['B737', 'persistent', /Height: -16 cm to -16 cm \(existing conflict remains\)/],
    ['', 'unknown', /Height: unknown to -16 cm \(change unknown\)/]
  ]) {
    const flight = { ...leg, before };
    assert.equal(changes(chair, flight)[1], label);
    assert.match(message(chair, flight), pattern);
    assert.match(message(chair, flight), /height limit by 16 cm/);
  }
});

test('A resolved width conflict and new height conflict coexist', () => {
  const dims = ['90', '100', '110'];
  assert.deepEqual(changes(dims, leg), ['resolved', 'new', 'within']);
  const note = message(dims, leg);
  assert.match(note, /Width: -5 cm to \+10 cm \(previous conflict cleared\)/);
  assert.match(note, /Height: \+30 cm to -16 cm \(new conflict\)/);
  assert.match(note, /Length: \+5 cm to \+15 cm \(within both limits\)/);
});

test('Equality is within and missing data affects only the unknown comparison', () => {
  assert.deepEqual(changes(['85', '84', '125'], leg), ['within', 'within', 'resolved']);
  assert.deepEqual(changes(chair, { ...leg, before: 'A330', after: 'B787' }),
    ['unchanged', 'unchanged', 'unchanged']);
  assert.deepEqual(changes(['', '100', '110'], leg), ['unknown', 'new', 'within']);
  assert.match(message(['', '100', '110'], leg), /Width: unknown to unknown \(change unknown\)/);
  assert.match(message(chair, { ...leg, after: '' }), /Height: \+30 cm to unknown \(change unknown\)/);
});

test('Alternatives filter all three axes and require a verified, complete conflict', () => {
  assert.deepEqual(alternatives(chair, leg), ['Dash 8', 'A330', 'A380', 'B787']);
  assert.deepEqual(alternatives(['90', '100', '110'], leg), ['A330', 'A380', 'B787']);
  assert.deepEqual(alternatives(['150', '160', '150'], leg), ['A330', 'A380', 'B787']);
  assert.deepEqual(alternatives(['150', '160', '151'], leg), []);
  assert.deepEqual(alternatives(['70', '100', ''], leg), []);
  assert.deepEqual(alternatives(['70', '84', '110'], leg), []);
  for (const fields of [{ confirmed: false }, { carrier: 'Other' }, { after: 'A320' }]) {
    assert.deepEqual(alternatives(chair, { ...leg, ...fields }), []);
  }
});
