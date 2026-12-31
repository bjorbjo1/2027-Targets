// Pace calculations. No DOM or storage here, so it can be tested with Node.
(function (root) {
  const DAY = 86400000;

  // Day number within `year` for a local date: 1 = 1 January. <1 before, >365 after.
  function dayOfYear(date, year) {
    const d = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
    return Math.round((d - Date.UTC(year, 0, 1)) / DAY) + 1;
  }

  function daysInYear(year) {
    return Math.round((Date.UTC(year + 1, 0, 1) - Date.UTC(year, 0, 1)) / DAY);
  }

  // Trainings that must be done by the end of `day` to be on plan.
  function required(day, target, days) {
    return Math.floor((target * Math.max(0, Math.min(day, days))) / days);
  }

  // done: trainings so far; today: day number; doneToday: one is logged today.
  function plan({ done, target, days, today, doneToday }) {
    const yearPct = (Math.max(0, Math.min(today, days)) / days) * 100;
    const donePct = (done / target) * 100;
    const base = { yearPct, donePct };

    if (done >= target) return { ...base, state: 'complete' };
    if (today < 1) return { ...base, state: 'before', startsIn: 1 - today };
    if (today > days) return { ...base, state: 'over', missing: target - done };

    // The last day already settled: today if trained today, otherwise yesterday.
    const settled = doneToday ? today : today - 1;

    if (done >= required(settled, target, days)) {
      let last = settled; // last day we could reach without training again
      while (last < days && done >= required(last + 1, target, days)) last++;
      return { ...base, state: 'ahead', rest: last - settled, nextBy: last + 1 };
    }

    for (let k = 1; settled + k <= days; k++) {
      if (done + k >= required(settled + k, target, days)) {
        return { ...base, state: 'behind', streak: k, fromToday: !doneToday };
      }
    }
    return { ...base, state: 'unreachable', missing: target - done, daysLeft: days - settled };
  }

  const api = { dayOfYear, daysInYear, required, plan };
  if (typeof module !== 'undefined') module.exports = api;
  else root.Plan = api;
})(this);
