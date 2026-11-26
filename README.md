# RumahKas — The Hartono Household Budget

[![make.fun bounty](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/rivan122/rumahkas-budget/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/rivan122/rumahkas-budget/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)

RumahKas keeps one household's money in order: the month at a glance, every
transaction, budgets that hold, bills on time and savings goals that grow.
Built for the [Make the best household budget site](https://make.fun/bounty/best-household-budget-site-20261126-1457)
bounty on make.fun.

## The household

Andi & Maya Hartono, with Dita (11) and Bimo (8), in Jakarta. November 2026:
**Rp 21.845.000** in, **Rp 12.839.500** out, **Rp 9.005.500** left to save — a 41%
savings rate. Every figure on the site is this household's real ledger.

## What it does

- **Dashboard** — income vs spending, savings rate, where the money went (donut
  chart), bills still to pay, recent transactions, savings progress.
- **Transactions** — the full ledger: add, edit and delete entries, search and
  filter by category. Saved in the browser (localStorage), so it survives reloads.
- **Budgets** — a monthly limit per category with progress bars; over-budget
  categories are flagged and limits can be changed in place.
- **Bills** — fixed costs with due dates; mark each one paid when the money goes out.
- **Goals** — savings pots with targets and progress; add money whenever there is
  some to spare.
- **Reports** — six months of income vs spending (hand-drawn SVG charts), a
  month-by-month table and the biggest single payments.

## Run it

Static files, no build step, no network requests:

```sh
python3 -m http.server --directory app 8080
# open http://localhost:8080
```

`main.ts` (Node 22) hands the entry in: it copies `app/` and `screenshots/`
to the output directory and writes `dossier.json` with the vendored make.fun
library:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

MIT — see [LICENSE](LICENSE).
