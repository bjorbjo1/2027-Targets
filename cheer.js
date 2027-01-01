// Picks the message shown after saving. No DOM or storage here, so it can be tested with Node.
(function (root) {
  const LINES = {
    trainings: ['Stronger than yesterday 💪', 'Sweat now, shine later ✨', 'Future you says thanks 🙌', 'That one counted. Literally 🏋️', 'No excuses, just results 🔥'],
    desert: ['Cool as a cactus 🌵', 'The desert suits you 🏜️', 'Mirage resisted 😎', 'Clear head, clear horizon 🌅', 'The beach can wait 🏖️'],
    meditation: ['The monkey is napping 🐒', 'Om sweet om 🧘', 'Inner peace: loading… ☁️', 'Calm looks good on you 🌿', 'Breathe in, show off 😌'],
    md: ['Another one on the board ✅', 'Small steps, big year 🚀', 'Nicely done 👏', 'Look at you go 🙌'],
    under76: ['Right on target 🎯', 'Steady as she goes ⚓', 'Light on your feet 🪶', 'Keep that rhythm 🎶'],
  };

  // changes: [{ id, name, target, before, after, streak, newRecord, weekHit, weeks }]
  // Returns { text, big } for the most impressive thing that happened, or null if nothing was added.
  function pick(changes, last, random = Math.random) {
    const up = changes.filter(c => c.after > c.before);
    if (!up.length) return null;

    const crossed = (c, share) => c.before < c.target * share && c.after >= c.target * share;
    for (const c of up) if (crossed(c, 1)) return { big: true, text: `${c.name}: ${c.target} of ${c.target}. You did it! 🏆` };
    for (const [share, words] of [[.75, 'Three quarters done'], [.5, 'Halfway there'], [.25, 'A quarter done']])
      for (const c of up) if (crossed(c, share)) return { big: true, text: `${c.name}: ${words}! 🎉` };

    const byStreak = up.filter(c => c.streak >= 3).sort((a, b) => b.streak - a.streak);
    const record = byStreak.find(c => c.newRecord);
    if (record) return { big: true, text: `${record.name}: new record, ${record.streak} days in a row! 🔥` };
    const week = up.filter(c => c.weekHit).sort((a, b) => b.weeks - a.weeks)[0];
    if (week) return week.weeks > 1
      ? { big: week.weeks % 4 === 0, text: `${week.name}: week goal hit, ${week.weeks} weeks in a row! ⚡` }
      : { big: false, text: `${week.name}: week goal hit! ⚡` };
    const round = byStreak.find(c => c.streak === 3 || c.streak % 7 === 0);
    if (round) return { big: round.streak >= 7, text: `${round.name}: ${round.streak} days in a row 🔥` };

    const lines = up.flatMap(c => LINES[c.id] || []).filter(l => l !== last);
    return { big: false, text: lines[Math.floor(random() * lines.length)] || 'Saved. Nice work 👏' };
  }

  const api = { pick, LINES };
  if (typeof module !== 'undefined') module.exports = api;
  else root.Cheer = api;
})(this);
