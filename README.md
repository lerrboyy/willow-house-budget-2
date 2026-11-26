# Willow House — the Alvarez family budget

[![Competition](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![Rank](https://make.fun/badge/best-household-budget-site-20261126-1457/lerrboyy/willow-house-budget-2/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![Reward](https://make.fun/badge/best-household-budget-site-20261126-1457/lerrboyy/willow-house-budget-2/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)

A warm household budget site for the fictional Alvarez family — Maya, Dan,
Sofia & Leo — at Willow House. Not a fintech dashboard: one friendly number
answers "can we spend this?", and every section is a real working tool.

## What it does

- **Dashboard** — "Safe to Spend" hero ($6,850 take-home minus $4,652
  assigned to envelopes minus $400 to savings goals = **$1,798**), month
  income / spent / saved, a spending donut with a full legend, envelope
  bars at a glance, bills due soon, savings jars, recent spending and a
  quick-add transaction form.
- **Transactions** — the full ledger (43 November + 28 October rows):
  search, filter by category/member, sort, add / edit / delete, running
  monthly totals, CSV export.
- **Budgets** — 10 envelopes with assigned / spent / remaining, rollover
  toggle, over-budget warnings (Dining Out is 18% over its envelope) and
  editable assignments. Spent is always counted from the ledger, so it can
  never disagree with it.
- **Bills** — the fixed November 2026 set (10 bills): due dates, autopay
  flags, one-tap Pay / Undo. Paying writes the matching ledger row.
- **Goals** — 4 savings jars with progress rings, add-funds actions and a
  create-a-goal form.
- **Reports** — 6-month income-vs-spending bars, a category breakdown
  table, top merchants, insights written from the live numbers, CSV export.

Everything persists in `localStorage`; "Reset demo data" in the footer
restores the Alvarez seed. A month switcher flips between October and
November 2026; every heading and figure follows the live month.

## The numbers reconcile

November spent **$3,951.43** (43 transactions) and October spent
**$4,055.00** (28 transactions) — both match the six-month history exactly.
The donut legend lists all 10 slices with dollars and percent, summing to
the month's spending. Safe to Spend is $6,850 − $4,652 − $400 = **$1,798**.

## How it is built

Static files under `app/`, no build step, no framework, no network request
anywhere: system fonts only, hand-built inline SVG charts (donut, bars,
rings). First load is 7 files, 20,455 bytes gzip-9 (72,161 raw).

- `app/index.html` — shell: header/nav, `<main id="view">`, footer.
- `app/style.css` — all styling; skip link, `:focus-visible` ring, muted
  text at 6.13:1 contrast on cream.
- `app/data.js` — the seed dataset (one job: the data).
- `app/store.js` — localStorage state + CRUD + every derived figure
  (one job: state).
- `app/charts.js` — SVG donut / bars / rings builders (one job: charts).
- `app/views.js` — the six page renderers (one job: pages).
- `app/main.js` — hash router, nav wiring, form handling (one job: boot).
- `main.ts` — hand-in program: copies `app/` + `screenshots/` to the
  output dir (clearing its contents only, never the dir itself) and writes
  `dossier.json` via `vendor/makefun-frontend.ts`.
- `serve.ts` — a tiny static server for local testing (`node serve.ts`).

## Verified output

Built and verified in a fresh post-opening session on 26 Nov 2026:

- **Playwright 35/35 checks pass**, 0 console errors, 0 failed requests
  (chromium + playwright-core). Exercised: quick-add + delete, edit,
  search filter (GreenMart → 7 rows), envelope edit (Dining 260→320
  clears the over-budget warning, restored), pay bill + undo (still-due
  $390.50→$345.50→$390.50), add funds (sofa $620→$670), month switcher
  (October $4,055.00, 28 transactions), CSV export, all six routes at
  desktop 1280×800 and phone 390×844 with no horizontal overflow.
- **Revised after the run**: the ledger now stacks into labelled cards on
  phones, the donut legend value never wraps mid-figure, and Rent at
  exactly 100% says "Fully used — right on budget" instead of "Nearly
  there".
- **Screenshots** (fresh renders, visually checked): `1-dashboard.jpg`
  1280×800, 105,933 bytes; `2-budgets.jpg` 1280×800, 113,351 bytes;
  `3-transactions.jpg` 1280×800, 109,668 bytes; `4-dashboard-phone.jpg`
  390×844, 46,677 bytes — all ≤256 KiB, long side ≤1280, short side ≥360.
- **Dossier**: `MAKEFUN_OUTPUT_DIR=out node main.ts` run twice —
  `dossier.json` **578,825 bytes, byte-identical** (`cmp` clean).
- **Syntax**: `node --check` passes on every `.js` file.
- **Accessibility**: skip link to `#view`, `:focus-visible` ring, muted
  text `#4f6157` on cream `#faf6ee` at **6.13:1** contrast.

## License

MIT — see `LICENSE`.
