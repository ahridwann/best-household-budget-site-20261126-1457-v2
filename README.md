# Household Ledger

[![make.fun](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/ahridwann/best-household-budget-site-20261126-1457-v2/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/ahridwann/best-household-budget-site-20261126-1457-v2/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)

A monthly budget site for one household: a planner, an expense tracker,
savings goals, a monthly trend and a money checklist. Built for the
[make.fun best household budget site bounty](https://make.fun/bounty/best-household-budget-site-20261126-1457).

The example household is a family of four in Indonesia. Its default figures
are real: average monthly spending per person from BPS — Statistics
Indonesia, *Pengeluaran untuk Konsumsi Penduduk Indonesia*, Susenas
March 2024 (Rp 1,500,556 per person; Rp 6,002,224 for four people).
Every number on the site can be edited, and the site keeps working
entirely offline — no network request, no account, no tracking.

## Pages

- **Overview** — the month at a glance: totals, a spending donut,
  spent vs planned bars, goals preview and recent expenses.
- **Planner** — monthly income and seven expense categories, editable
  amounts, totals that recompute live, left-to-assign down to zero.
- **Tracker** — add and remove expenses, running totals by category
  and by month.
- **Goals** — savings goals with progress bars and target dates;
  add money, add or remove goals.
- **Trends** — a six-month bar chart (tap a bar to edit that month),
  the six-month average and the national spending series for context.
- **Tips** — eight practical money tips and an eight-item checklist
  that remembers what you ticked.

State is kept in your browser (localStorage, with an in-memory
fallback), and **Reset the example household** restores the defaults.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080. No build step, no dependencies:
`app/` is plain static files. `main.ts` (Node 22, standard library
only) copies `app/` and `screenshots/` to the output directory and
writes `dossier.json`:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `app/index.html` — page shell: header, navigation, footer
- `app/main.js` — hash router and event wiring
- `app/views.js` — one renderer per page
- `app/state.js` — state, storage and every change the site can make
- `app/data.js` — BPS figures, default household, tips and goals
- `app/charts.js` — hand-drawn SVG donut and bar charts
- `app/format.js` — rupiah formatting
- `app/style.css` — the whole look (system fonts only)

---

Built with [make.fun](https://make.fun) — referral code `kc98nxwf`.
