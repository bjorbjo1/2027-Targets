const test = require('node:test');
const assert = require('node:assert');
const { dayOfYear, required, plan } = require('./plan.js');
const at = (done, today, doneToday = false) =>
  plan({ done, target: 250, days: 365, today, doneToday });

test('day numbers', () => {
  assert.equal(dayOfYear(new Date(2026, 11, 31, 23, 59), 2027), 0);
  assert.equal(dayOfYear(new Date(2027, 0, 1), 2027), 1);
  assert.equal(dayOfYear(new Date(2027, 6, 1, 0, 5), 2027), 182);
  assert.equal(dayOfYear(new Date(2027, 11, 31, 23, 59), 2027), 365);
});

test('year states', () => {
  assert.equal(at(0, 0).state, 'before');
  assert.equal(at(0, 0).startsIn, 1);
  assert.equal(at(240, 366).state, 'over');
  assert.equal(at(250, 300).state, 'complete');
});

test('first days', () => {
  assert.equal(at(0, 1).rest, 1);          // may rest 1 Jan
  assert.equal(at(0, 2).rest, 0);          // must train 2 Jan
  assert.equal(at(0, 2).nextBy, 2);
  assert.equal(at(0, 3).state, 'behind');
});

test('unreachable at one a day', () => {
  assert.equal(at(200, 350).state, 'unreachable');
});

for (const target of [200, 250, 300]) test('advice is exact for every day and count, target ' + target, () => {
  const ok = (n, d) => n >= required(d, target, 365);
  for (let today = 1; today <= 365; today++) for (let n = 0; n < target; n++) for (const dt of [false, true]) {
    const p = plan({ done: n, target, days: 365, today, doneToday: dt }), s = dt ? today : today - 1;
    if (p.state === 'ahead') {
      assert.ok(ok(n, s + p.rest));
      assert.ok(!ok(n, s + p.rest + 1));
    } else if (p.state === 'behind') {
      assert.ok(ok(n + p.streak, s + p.streak));
      for (let k = 0; k < p.streak; k++) assert.ok(!ok(n + k, s + k));
    } else {
      assert.equal(p.state, 'unreachable');
      assert.ok(n + (365 - s) < target);
    }
  }
});
