# 2027 Targets

A one-screen iPhone web app for tracking targets in 2027. Data is stored only on the phone.
The top panel shows the year, the combined result and points per week (every log is one point).

- **Target 1:** 250 trainings in the year.
- **Target 2:** 300 desert days in the year.
- **Target 3:** 200 days of meditation in the year.
- **Diet** and **Days <76:** 100 each, shown as a count and percentage.

The day buttons at the bottom step to another date. Past days can be corrected and saved; future days are only a preview.
The info icon on each panel opens its history by month and week, with current and longest streak.
Trainings, Meditation and Diet also have a week streak: weeks in a row with at least one log.
The ⋯ button saves a backup file and restores from one.

Pushing to `main` runs the tests and deploys to GitHub Pages (Settings → Pages → Source: GitHub Actions).
Run the tests locally with `node --test`.
