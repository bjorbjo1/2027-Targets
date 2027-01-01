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
