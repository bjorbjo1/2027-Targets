const test = require('node:test');
const assert = require('node:assert');
const { create, parse, due } = require('./backup.js');
const ids = ['a', 'b'], data = { a: ['2027-01-01', '2027-01-02'], b: [] };

test('round trip', () => assert.deepEqual(parse(create(data, ids, '2027-02-01'), ids), { date: '2027-02-01', data }));
test('a target missing from an older file becomes empty', () =>
  assert.deepEqual(parse(create(data, ['a'], '2027-02-01'), ids).data.b, []));
test('rejects other and damaged files', () => {
  const good = JSON.parse(create(data, ids, '2027-02-01'));
  for (const bad of ['', 'hello', 'null', '[]', '{}',
    JSON.stringify({ ...good, app: 'x' }), JSON.stringify({ ...good, data: null }),
    JSON.stringify({ ...good, date: 'soon' }), JSON.stringify({ ...good, data: { a: 5 } }),
    JSON.stringify({ ...good, data: { a: ['<b>'] } })]) assert.throws(() => parse(bad, ids), undefined, bad);
});
test('reminder', () => {
  assert.equal(due({ a: [] }, null, '2027-06-01'), false);
  assert.equal(due(data, null, '2027-01-15'), false);
  assert.equal(due(data, null, '2027-01-16'), true);
  assert.equal(due(data, '2027-03-01', '2027-03-15'), false);
  assert.equal(due(data, '2027-03-01', '2027-03-16'), true);
});
