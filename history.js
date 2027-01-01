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

  // Runs of consecutive days with at least one log. The current streak stays alive
  // through today until the day is over. Ties for longest go to the earliest.
  function streaks(dates, today) {
    const days = [...new Set(dates)].filter(d => d <= today).sort();
    const out = { current: 0, longest: 0, start: null, end: null };
    let run = 0;
    days.forEach((d, i) => {
      run = i && Date.parse(d) - Date.parse(days[i - 1]) === DAY ? run + 1 : 1;
      if (run > out.longest) Object.assign(out, { longest: run, start: days[i - run + 1], end: d });
    });
    if (days.length && Date.parse(today) - Date.parse(days.at(-1)) <= DAY) out.current = run;
    return out;
  }

  // Runs of consecutive weeks that reached `goal` logs. The short weeks at the year's
  // edges get a proportionally smaller goal. The week in progress can't break a run.
  function weekStreaks(dates, today, goal, year) {
    const weeks = group(dates.filter(d => d <= today), year).weeks.filter(w => w.start <= today);
    const out = { current: 0, longest: 0, start: null, end: null, count: 0, goal };
    let run = 0;
    weeks.forEach((w, i) => {
      const length = (Date.parse(w.end) - Date.parse(w.start)) / DAY + 1;
      const need = Math.max(1, Math.round(goal * length / 7));
      const running = i === weeks.length - 1 && today <= w.end;
      if (w.count >= need) {
        run++;
        if (run > out.longest) Object.assign(out, { longest: run, start: weeks[i - run + 1].start, end: w.end });
      } else if (!running) run = 0;
      if (running) Object.assign(out, { count: w.count, goal: need });
    });
    out.current = run;
    return out;
  }

  const api = { group, isoWeek, streaks, weekStreaks };
  if (typeof module !== 'undefined') module.exports = api;
  else root.Logs = api;
})(this);
