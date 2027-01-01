const test = require('node:test');
const assert = require('node:assert');
const { group } = require('./history.js');

test('2027 is split into 12 months and 53 Monday weeks', () => {
  const { months, weeks } = group([], 2027);
  assert.equal(months.length, 12);
  assert.deepEqual([months[1].start, months[1].end], ['2027-02-01', '2027-02-28']);
  assert.equal(weeks.length, 53);
  assert.deepEqual(weeks[0], { start: '2027-01-01', end: '2027-01-03', count: 0, week: 53 });
  assert.deepEqual(weeks[1], { start: '2027-01-04', end: '2027-01-10', count: 0, week: 1 });
  assert.deepEqual(weeks[52], { start: '2027-12-27', end: '2027-12-31', count: 0, week: 52 });
});

test('logs land in the right month and week, several a day included', () => {
  const { months, weeks } = group(['2027-01-03', '2027-01-04', '2027-01-31', '2027-02-01', '2027-02-01', '2027-12-31'], 2027);
  assert.deepEqual(months.map(m => m.count), [3, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1]);
  assert.equal(weeks[0].count, 1);
  assert.equal(weeks[1].count, 1);
  assert.equal(weeks.find(w => w.start === '2027-02-01').count, 2);
  assert.equal(weeks.reduce((s, w) => s + w.count, 0), 6);
});

test('streaks', () => {
  const { streaks } = require('./history.js');
  const d = ['2027-01-01', '2027-01-02', '2027-01-02', '2027-01-03', '2027-02-28', '2027-03-01'];
  assert.deepEqual(streaks(d, '2027-03-01'), { current: 2, longest: 3, start: '2027-01-01', end: '2027-01-03' });
  assert.equal(streaks(d, '2027-03-02').current, 2); // today isn't logged yet, still alive
  assert.equal(streaks(d, '2027-03-03').current, 0); // a day was missed
  assert.equal(streaks([...d].reverse(), '2027-03-01').longest, 3); // order doesn't matter
  assert.equal(streaks(d, '2027-01-02').current, 2); // later logs are ignored
  assert.deepEqual(streaks([], '2027-03-01'), { current: 0, longest: 0, start: null, end: null });
  assert.equal(streaks(['2027-03-27', '2027-03-28', '2027-03-29'], '2027-03-29').current, 3); // clocks change
});

test('week streaks', () => {
  const { weekStreaks } = require('./history.js');
  const days = (from, n) => Array.from({ length: n }, (_, i) => new Date(Date.parse(from) + i * 86400000).toISOString().slice(0, 10));
  const w = (d, today, goal = 5) => weekStreaks(d, today, goal, 2027);
  // 1-3 Jan needs 2 of 5; then two full weeks of 5
  const d = [...days('2027-01-01', 2), ...days('2027-01-04', 5), ...days('2027-01-11', 5)];
  assert.deepEqual(w(d, '2027-01-17'), { current: 3, longest: 3, start: '2027-01-01', end: '2027-01-17', count: 5, goal: 5 });
  assert.equal(w(d, '2027-01-18').current, 3); // new week in progress, still alive
  assert.equal(w(d, '2027-01-24').current, 3); // last day of it
  assert.equal(w(d, '2027-01-25').current, 0); // that week was missed
  assert.equal(w(d, '2027-01-25').longest, 3);
  assert.equal(w(days('2027-01-04', 4), '2027-01-11').current, 0); // one short
  assert.equal(w(['2027-01-05', '2027-01-05'], '2027-01-12', 2).current, 1); // two on one day both count
  assert.equal(w(d, '2027-01-08').current, 2); // later logs are ignored
  assert.deepEqual([w(d, '2027-01-02').goal, w([], '2027-12-31').goal], [2, 4]);
  assert.equal(w([], '2026-12-31').current, 0);
});
