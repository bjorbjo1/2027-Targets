// Backup file format and reminder rule. No DOM or storage here, so it can be tested with Node.
(function (root) {
  const APP = '2027-targets', REMIND_AFTER = 14;
  const isDate = s => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(Date.parse(s));

  const create = (data, ids, date) => JSON.stringify({
    app: APP, version: 1, date, data: Object.fromEntries(ids.map(id => [id, data[id] || []])),
  }, null, 2);

  // Returns { date, data } or throws if the file isn't a sound backup.
  function parse(text, ids) {
    const f = JSON.parse(text);
    if (!f || f.app !== APP || f.version !== 1 || !isDate(f.date) || !f.data || typeof f.data !== 'object') throw new Error('not a backup');
    const data = {};
    for (const id of ids) {
      const list = f.data[id] === undefined ? [] : f.data[id]; // target added after the backup
      if (!Array.isArray(list) || !list.every(isDate)) throw new Error('damaged');
      data[id] = list;
    }
    return { date: f.date, data };
  }

  // Due two weeks after the last backup, or after the first log if there is none.
  function due(data, last, today) {
    const logs = Object.values(data).flat().sort();
    if (!logs.length) return false;
    return (Date.parse(today) - Date.parse(last || logs[0])) / 86400000 > REMIND_AFTER;
  }

  const api = { create, parse, due };
  if (typeof module !== 'undefined') module.exports = api;
  else root.Backup = api;
})(this);
