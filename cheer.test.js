const test = require('node:test');
const assert = require('node:assert');
const { pick, LINES } = require('./cheer.js');
const c = o => ({ id: 'trainings', name: 'Trainings', target: 250, before: 10, after: 11, streak: 1, newRecord: false, ...o });

test('no cheering when nothing was added', () => {
  assert.equal(pick([]), null);
  assert.equal(pick([c({ after: 9 })]), null);
});
test('milestones come first, and only when crossed', () => {
  assert.match(pick([c({ before: 249, after: 250, streak: 9 })]).text, /You did it/);
  assert.match(pick([c({ before: 124, after: 125 })]).text, /Halfway/);
  assert.match(pick([c({ before: 62, after: 63 })]).text, /quarter/);
  assert.ok(LINES.trainings.includes(pick([c({ before: 125, after: 126 })]).text));
  assert.ok(LINES.trainings.includes(pick([c({ before: 250, after: 251 })]).text));
});
test('streaks', () => {
  assert.match(pick([c({ streak: 6, newRecord: true })]).text, /new record, 6 days/);
  assert.match(pick([c({ streak: 3 })]).text, /3 days in a row/);
  assert.match(pick([c({ streak: 7 })]).text, /7 days in a row/);
  assert.ok(LINES.trainings.includes(pick([c({ streak: 5 })]).text));
});
test('never the same line twice running', () => {
  for (let i = 0; i < 50; i++) assert.notEqual(pick([c()], LINES.trainings[0]).text, LINES.trainings[0]);
});
test('week goals', () => {
  assert.equal(pick([c({ weekHit: true, weeks: 1 })]).text, 'Trainings: week goal hit! ⚡');
  assert.match(pick([c({ weekHit: true, weeks: 4, streak: 7 })]).text, /4 weeks in a row/);
  assert.equal(pick([c({ weekHit: true, weeks: 4 })]).big, true);
});
