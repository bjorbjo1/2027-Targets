// Groups log dates into the year's months and weeks. No DOM or storage here, so it can be tested with Node.
(function (root) {
  const DAY = 86400000;
  const key = ms => new Date(ms).toISOString().slice(0, 10);

  // ISO week number: weeks start on Monday and belong to the year holding their Thursday.
  function isoWeek(ms) {
    const thursday = ms + (3 - (new Date(ms).getUTCDay() + 6) % 7) * DAY;
    return Math.floor((thursday - Date.UTC(new Date(thursday).getUTCFullYear(), 0, 1)) / DAY / 7) + 1;
  }

  // Periods are { start, end, count } with inclusive dates; weeks are cut at the year's edges.
  function group(dates, year) {
    const perDay = {};
    for (const d of dates) perDay[d] = (perDay[d] || 0) + 1;
    const months = [], weeks = [];
    for (let ms = Date.UTC(year, 0, 1); ms < Date.UTC(year + 1, 0, 1); ms += DAY) {
      const d = new Date(ms), day = key(ms), n = perDay[day] || 0;
      if (d.getUTCDate() === 1) months.push({ start: day, count: 0 });
      if (!weeks.length || d.getUTCDay() === 1) weeks.push({ start: day, count: 0, week: isoWeek(ms) });
      for (const p of [months.at(-1), weeks.at(-1)]) { p.end = day; p.count += n; }
    }
    return { months, weeks };
  }

  const api = { group, isoWeek };
  if (typeof module !== 'undefined') module.exports = api;
  else root.Logs = api;
})(this);
