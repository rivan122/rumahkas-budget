// RumahKas — one renderer per page. Each returns the page's HTML for a
// route; app.js puts it on screen and wires the buttons.
import { CATEGORIES } from './data.js';
import { fmtRp, fmtSigned, monthLabel, monthShort, dateLabel, pct, todayIso } from './format.js';
import {
  monthTransactions, monthTotals, categoryTotals, monthHistory,
  availableMonths, biggestExpenses,
} from './store.js';
import { donutChart, barsChart } from './charts.js';

export function esc(text) {
  return String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function monthPicker(state, current) {
  const months = availableMonths(state);
  const options = months.map((m) =>
    '<option value="' + m + '"' + (m === current ? ' selected' : '') + '>' + monthLabel(m) + '</option>').join('');
  return '<label class="month-switch"><span class="muted small">Month</span>' +
    '<select data-action="pick-month" aria-label="Choose month">' + options + '</select></label>';
}

function categoryColor(name) {
  const found = CATEGORIES.find((c) => c.name === name);
  return found ? found.color : '#6b7a72';
}

function txRow(t, withActions) {
  const cls = t.amount >= 0 ? 'pos' : 'neg';
  const shown = t.amount >= 0 ? fmtSigned(t.amount) : fmtRp(t.amount);
  let actions = '';
  if (withActions) {
    actions = '<td class="num"><button class="small secondary" data-action="edit-tx" data-id="' + t.id + '">Edit</button> ' +
      '<button class="small danger" data-action="delete-tx" data-id="' + t.id + '">Delete</button></td>';
  }
  return '<tr><td>' + dateLabel(t.date) + '</td><td>' + esc(t.desc) + '</td>' +
    '<td><span class="chip" style="background:' + categoryColor(t.category) + '22;color:' + categoryColor(t.category) + '">' +
    esc(t.category) + '</span></td>' +
    '<td class="num ' + cls + '">' + shown + '</td>' + actions + '</tr>';
}

// --- Dashboard -----------------------------------------------------------
export function renderDashboard(state, ui) {
  const ym = ui.month;
  const totals = monthTotals(state, ym);
  const cats = categoryTotals(state, ym);
  const rate = totals.income ? pct(totals.left, totals.income) : 0;
  const recent = monthTransactions(state, ym).slice(0, 8);
  const over = Object.entries(state.budgets)
    .filter(([name, limit]) => (cats[name] || 0) > limit)
    .map(([name, limit]) => ({ name, overBy: (cats[name] || 0) - limit }));
  const unpaid = state.bills.filter((b) => !b.paid).sort((a, b) => a.dueDay - b.dueDay);
  const segments = Object.entries(cats)
    .map(([name, value]) => ({ label: name, value, color: categoryColor(name) }))
    .sort((a, b) => b.value - a.value);
  const goalsDone = state.goals.reduce((s, g) => s + g.saved, 0);
  const goalsTarget = state.goals.reduce((s, g) => s + g.target, 0);

  let warn = '';
  if (over.length) {
    warn = '<div class="callout warn"><p><strong>Heads up:</strong> ' + over.map((o) =>
      esc(o.name) + ' is over budget by ' + fmtRp(o.overBy)).join('; ') +
      '. <a href="#/budgets">Review the budgets</a>.</p></div>';
  }

  return '<div class="page-head"><div><h1>' + monthLabel(ym) + ' at a glance</h1>' +
    '<p class="lede">Income, spending and what is left — for Andi &amp; Maya Hartono and the kids, in Jakarta.</p></div>' +
    monthPicker(state, ym) + '</div>' + warn +
    '<section class="grid grid-4" aria-label="Month totals">' +
    '<div class="card stat"><div class="label">Money in</div><div class="value good">' + fmtRp(totals.income) + '</div>' +
    '<div class="sub">Salary, freelance &amp; interest</div></div>' +
    '<div class="card stat"><div class="label">Money out</div><div class="value">' + fmtRp(totals.spent) + '</div>' +
    '<div class="sub">' + monthTransactions(state, ym).filter((t) => t.amount < 0).length + ' payments this month</div></div>' +
    '<div class="card stat"><div class="label">Left to save</div><div class="value ' + (totals.left >= 0 ? 'good' : 'bad') + '">' + fmtRp(totals.left) + '</div>' +
    '<div class="sub">Income minus spending</div></div>' +
    '<div class="card stat"><div class="label">Savings rate</div><div class="value good">' + rate + '%</div>' +
    '<div class="sub">Of every rupiah earned</div></div></section>' +
    '<section class="grid grid-2 mt">' +
    '<div class="card"><h2>Where the money went</h2>' + donutChart(segments, 220) + '</div>' +
    '<div class="card"><h2>Bills still to pay</h2>' +
    (unpaid.length ? unpaid.map((b) =>
      '<div class="kv"><span><b>' + esc(b.name) + '</b><br><span class="muted small">Due ' + b.dueDay + ' ' + monthLabel(ym) +
      (b.note ? ' · ' + esc(b.note) : '') + '</span></span><b>' + fmtRp(b.amount) + '</b></div>').join('') :
      '<p>Every bill this month is paid. Nothing is due.</p>') +
    '<p class="mt"><a href="#/bills">See all bills &rarr;</a></p></div></section>' +
    '<section class="grid grid-2 mt">' +
    '<div class="card"><h2>Recent transactions</h2><div class="table-scroll"><table>' +
    '<thead><tr><th>Date</th><th>What</th><th>Category</th><th class="num">Amount</th></tr></thead><tbody>' +
    recent.map((t) => txRow(t, false)).join('') + '</tbody></table></div>' +
    '<p class="mt"><a href="#/transactions">Open the full ledger &rarr;</a></p></div>' +
    '<div class="card"><h2>Savings goals</h2>' +
    '<p class="big">' + fmtRp(goalsDone) + ' <span class="muted small">saved of ' + fmtRp(goalsTarget) + ' target</span></p>' +
    state.goals.map((g) => '<div class="bar-row"><span>' + esc(g.name) + '</span><b>' + pct(g.saved, g.target) + '%</b></div>' +
      '<div class="bar"><i style="width:' + pct(g.saved, g.target) + '%"></i></div>').join('') +
    '<p class="mt"><a href="#/goals">Manage goals &rarr;</a></p></div></section>';
}

// --- Transactions --------------------------------------------------------
function txForm(state, ui) {
  const editing = ui.editingId ? state.transactions.find((t) => t.id === ui.editingId) : null;
  const d = editing || { date: todayIso(), desc: '', category: 'Groceries', amount: '' };
  const kind = editing ? (editing.amount >= 0 ? 'income' : 'expense') : 'expense';
  const amount = editing ? Math.abs(editing.amount) : '';
  const catOptions = CATEGORIES.map((c) =>
    '<option' + (c.name === d.category ? ' selected' : '') + '>' + c.name + '</option>').join('');
  return '<div class="card"><h2>' + (editing ? 'Edit transaction' : 'Add a transaction') + '</h2>' +
    '<form data-form="tx" data-editing="' + (editing ? editing.id : '') + '">' +
    '<div class="row"><div class="field"><label for="f-date">Date</label>' +
    '<input id="f-date" name="date" type="date" value="' + d.date + '" required></div>' +
    '<div class="field"><label for="f-kind">Type</label><select id="f-kind" name="kind">' +
    '<option value="expense"' + (kind === 'expense' ? ' selected' : '') + '>Spending</option>' +
    '<option value="income"' + (kind === 'income' ? ' selected' : '') + '>Income</option></select></div>' +
    '<div class="field"><label for="f-amount">Amount (Rp)</label>' +
    '<input id="f-amount" name="amount" type="number" min="1" step="1" inputmode="numeric" value="' + amount + '" placeholder="250000" required></div></div>' +
    '<div class="row"><div class="field"><label for="f-desc">What was it?</label>' +
    '<input id="f-desc" name="desc" type="text" maxlength="80" value="' + esc(d.desc) + '" placeholder="e.g. Pasar Santa — weekly shop" required></div>' +
    '<div class="field"><label for="f-cat">Category</label><select id="f-cat" name="category">' + catOptions + '</select></div></div>' +
    '<div class="btn-row"><button type="submit">' + (editing ? 'Save changes' : 'Add to the ledger') + '</button>' +
    (editing ? '<button type="button" class="secondary" data-action="cancel-edit">Cancel</button>' : '') + '</div>' +
    '<p class="note">Saved in this browser only — nothing leaves your device.</p></form></div>';
}

export function renderTransactions(state, ui) {
  const ym = ui.month;
  let list = monthTransactions(state, ym);
  if (ui.txCategory) list = list.filter((t) => t.category === ui.txCategory);
  if (ui.txSearch) {
    const q = ui.txSearch.toLowerCase();
    list = list.filter((t) => t.desc.toLowerCase().includes(q));
  }
  const totals = monthTotals(state, ym);
  const catOptions = '<option value="">All categories</option>' + CATEGORIES.map((c) =>
    '<option' + (ui.txCategory === c.name ? ' selected' : '') + '>' + c.name + '</option>').join('');
  return '<div class="page-head"><div><h1>The ledger</h1>' +
    '<p class="lede">Every rupiah in and out, newest first. Add one, fix a mistake, or delete a duplicate — ' +
    'the totals everywhere else update at once.</p></div>' + monthPicker(state, ym) + '</div>' +
    '<section class="grid grid-4">' +
    '<div class="card stat"><div class="label">Money in</div><div class="value good">' + fmtRp(totals.income) + '</div></div>' +
    '<div class="card stat"><div class="label">Money out</div><div class="value">' + fmtRp(totals.spent) + '</div></div>' +
    '<div class="card stat"><div class="label">Left</div><div class="value ' + (totals.left >= 0 ? 'good' : 'bad') + '">' + fmtRp(totals.left) + '</div></div>' +
    '<div class="card stat"><div class="label">Entries shown</div><div class="value">' + list.length + '</div><div class="sub">of ' +
    monthTransactions(state, ym).length + ' in ' + monthLabel(ym) + '</div></div></section>' +
    '<section class="grid grid-2 mt">' + txForm(state, ui) +
    '<div class="card"><h2>Find it</h2>' +
    '<div class="field"><label for="f-search">Search the ledger</label>' +
    '<input id="f-search" data-input="tx-search" type="search" placeholder="e.g. Pasar, PLN, salary" value="' + esc(ui.txSearch || '') + '"></div>' +
    '<div class="field"><label for="f-filter-cat">Category</label><select id="f-filter-cat" data-input="tx-category">' + catOptions + '</select></div>' +
    '<p class="note">Filters apply to the month shown. Clear them to see the whole month again.</p>' +
    '<div class="btn-row"><button class="secondary" data-action="clear-filters">Clear filters</button>' +
    '<button class="secondary" data-action="reset-demo">Reset demo data</button></div>' +
    '<p class="note">Reset restores the Hartono household\u2019s original October and November ledger.</p></div></section>' +
    '<section class="card mt"><h2>Transactions — ' + monthLabel(ym) + '</h2>' +
    (list.length ? '<div class="table-scroll"><table><thead><tr><th>Date</th><th>What</th><th>Category</th><th class="num">Amount</th><th class="num">Actions</th></tr></thead><tbody>' +
      list.map((t) => txRow(t, true)).join('') + '</tbody></table></div>' :
      '<p>No transactions match. Try clearing the filters.</p>') + '</section>';
}

// --- Budgets ---------------------------------------------------------------
export function renderBudgets(state, ui) {
  const ym = ui.month;
  const cats = categoryTotals(state, ym);
  const totals = monthTotals(state, ym);
  const totalLimit = Object.values(state.budgets).reduce((s, v) => s + v, 0);
  const rows = Object.entries(state.budgets).map(([name, limit]) => {
    const spent = cats[name] || 0;
    const left = limit - spent;
    const p = pct(spent, limit);
    const cls = spent > limit ? 'over' : p >= 85 ? 'amber' : '';
    const status = spent > limit
      ? '<span class="chip red">Over by ' + fmtRp(-left) + '</span>'
      : '<span class="chip">Left ' + fmtRp(left) + '</span>';
    return '<div class="bill-row"><div class="goal-head"><b>' + esc(name) + '</b><span>' + status + '</span></div>' +
      '<div class="bar-row"><span>Spent ' + fmtRp(spent) + ' of ' + fmtRp(limit) + '</span><b>' + p + '%</b></div>' +
      '<div class="bar"><i class="' + cls + '" style="width:' + Math.min(100, p) + '%"></i></div>' +
      '<div class="btn-row mt"><label class="small muted" for="limit-' + esc(name) + '">Monthly limit (Rp)</label>' +
      '<input id="limit-' + esc(name) + '" data-limit="' + esc(name) + '" type="number" min="0" step="50000" value="' + limit + '" style="max-width:170px">' +
      '<button class="small" data-action="save-limit" data-category="' + esc(name) + '">Save limit</button></div></div>';
  }).join('');
  return '<div class="page-head"><div><h1>Budgets</h1>' +
    '<p class="lede">A limit for every kind of spending, set by the family at the start of the month. ' +
    'Change a limit and the bars move with it.</p></div>' + monthPicker(state, ym) + '</div>' +
    '<section class="grid grid-4">' +
    '<div class="card stat"><div class="label">Total budget</div><div class="value">' + fmtRp(totalLimit) + '</div><div class="sub">All categories, ' + monthLabel(ym) + '</div></div>' +
    '<div class="card stat"><div class="label">Spent so far</div><div class="value">' + fmtRp(totals.spent) + '</div><div class="sub">' + pct(totals.spent, totalLimit) + '% of the budget</div></div>' +
    '<div class="card stat"><div class="label">Still to spend</div><div class="value ' + (totalLimit - totals.spent >= 0 ? 'good' : 'bad') + '">' + fmtRp(totalLimit - totals.spent) + '</div></div>' +
    '<div class="card stat"><div class="label">Over budget</div><div class="value ' + (Object.entries(state.budgets).some(([n, l]) => (cats[n] || 0) > l) ? 'bad' : 'good') + '">' +
    Object.entries(state.budgets).filter(([n, l]) => (cats[n] || 0) > l).length + ' categories</div></div></section>' +
    '<section class="card mt"><h2>Category budgets — ' + monthLabel(ym) + '</h2>' + rows + '</section>';
}

// --- Bills -----------------------------------------------------------------
export function renderBills(state, ui) {
  const ym = ui.month;
  const unpaid = state.bills.filter((b) => !b.paid).sort((a, b) => a.dueDay - b.dueDay);
  const paid = state.bills.filter((b) => b.paid).sort((a, b) => a.dueDay - b.dueDay);
  const dueTotal = unpaid.reduce((s, b) => s + b.amount, 0);
  const paidTotal = paid.reduce((s, b) => s + b.amount, 0);
  function billRow(b) {
    const dueText = b.paid
      ? '<span class="chip">Paid ' + (b.paidDate ? dateLabel(b.paidDate) : '') + '</span>'
      : '<span class="chip amber">Due ' + b.dueDay + ' ' + monthLabel(ym) + '</span>';
    return '<div class="bill-row"><div class="goal-head"><b>' + esc(b.name) + '</b><span>' + fmtRp(b.amount) + '</span></div>' +
      '<p class="small muted">' + (b.note ? esc(b.note) + ' · ' : '') + dueText + '</p>' +
      '<div class="btn-row"><button class="small ' + (b.paid ? 'secondary' : '') + '" data-action="toggle-bill" data-id="' + b.id + '">' +
      (b.paid ? 'Mark unpaid' : 'Mark paid') + '</button>' +
      '<button class="small danger" data-action="delete-bill" data-id="' + b.id + '">Delete</button></div></div>';
  }
  return '<div class="page-head"><div><h1>Bills &amp; due dates</h1>' +
    '<p class="lede">The fixed costs that must not slip: rent, school, power, water, internet. ' +
    'Mark each one paid when the money goes out.</p></div>' + monthPicker(state, ym) + '</div>' +
    '<section class="grid grid-4">' +
    '<div class="card stat"><div class="label">Still to pay</div><div class="value ' + (unpaid.length ? 'warn' : 'good') + '">' + fmtRp(dueTotal) + '</div><div class="sub">' + unpaid.length + ' bills open</div></div>' +
    '<div class="card stat"><div class="label">Paid this month</div><div class="value good">' + fmtRp(paidTotal) + '</div><div class="sub">' + paid.length + ' bills settled</div></div>' +
    '<div class="card stat"><div class="label">Next due</div><div class="value">' + (unpaid.length ? unpaid[0].dueDay + ' ' + monthShort(ym) : '—') + '</div><div class="sub">' + (unpaid.length ? esc(unpaid[0].name) : 'Nothing outstanding') + '</div></div>' +
    '<div class="card stat"><div class="label">All bills</div><div class="value">' + state.bills.length + '</div><div class="sub">Tracked for ' + monthLabel(ym) + '</div></div></section>' +
    '<section class="grid grid-2 mt"><div class="card"><h2>To pay</h2>' +
    (unpaid.length ? unpaid.map(billRow).join('') : '<p>Nothing due — every bill is paid.</p>') + '</div>' +
    '<div class="card"><h2>Paid</h2>' +
    (paid.length ? paid.map(billRow).join('') : '<p>No bills paid yet this month.</p>') + '</div></section>' +
    '<section class="card mt"><h2>Add a bill</h2><form data-form="bill">' +
    '<div class="row"><div class="field"><label for="b-name">Bill name</label>' +
    '<input id="b-name" name="name" type="text" maxlength="60" placeholder="e.g. Gas cylinder refill" required></div>' +
    '<div class="field"><label for="b-amount">Amount (Rp)</label>' +
    '<input id="b-amount" name="amount" type="number" min="1" step="1000" placeholder="150000" required></div>' +
    '<div class="field"><label for="b-day">Due day of month</label>' +
    '<input id="b-day" name="dueDay" type="number" min="1" max="31" value="15" required></div></div>' +
    '<div class="field"><label for="b-note">Note (optional)</label>' +
    '<input id="b-note" name="note" type="text" maxlength="80" placeholder="e.g. Paid at the minimarket"></div>' +
    '<button type="submit">Add bill</button></form></section>';
}

// --- Goals -----------------------------------------------------------------
export function renderGoals(state) {
  const saved = state.goals.reduce((s, g) => s + g.saved, 0);
  const target = state.goals.reduce((s, g) => s + g.target, 0);
  return '<div class="page-head"><div><h1>Savings goals</h1>' +
    '<p class="lede">What the family is saving towards, and how close each pot is. ' +
    'Add money whenever there is some to spare — the bars move at once.</p></div></div>' +
    '<section class="grid grid-4">' +
    '<div class="card stat"><div class="label">Saved in all goals</div><div class="value good">' + fmtRp(saved) + '</div></div>' +
    '<div class="card stat"><div class="label">Total target</div><div class="value">' + fmtRp(target) + '</div></div>' +
    '<div class="card stat"><div class="label">Overall progress</div><div class="value good">' + pct(saved, target) + '%</div></div>' +
    '<div class="card stat"><div class="label">Goals</div><div class="value">' + state.goals.length + '</div><div class="sub">' +
    state.goals.filter((g) => g.saved >= g.target).length + ' fully funded</div></div></section>' +
    '<section class="grid grid-2e mt">' + state.goals.map((g) => {
      const p = pct(g.saved, g.target);
      const done = g.saved >= g.target;
      return '<div class="card"><div class="goal-head"><h2>' + esc(g.name) + '</h2>' +
        (done ? '<span class="chip">Funded</span>' : '<span class="chip amber">' + p + '%</span>') + '</div>' +
        '<p class="muted small">' + esc(g.note) + '</p>' +
        '<p class="big">' + fmtRp(g.saved) + ' <span class="muted small">of ' + fmtRp(g.target) + '</span></p>' +
        '<div class="bar"><i style="width:' + p + '%"></i></div>' +
        '<p class="small muted">' + fmtRp(g.target - g.saved) + ' to go</p>' +
        '<form data-form="goal-add" data-id="' + g.id + '" class="row">' +
        '<div class="field"><label for="add-' + g.id + '">Add savings (Rp)</label>' +
        '<input id="add-' + g.id + '" name="amount" type="number" min="1000" step="1000" placeholder="500000" required></div>' +
        '<div class="field" style="flex:0 0 auto;justify-content:flex-end"><button type="submit">Add to goal</button></div></form></div>';
    }).join('') + '</section>' +
    '<section class="card mt"><h2>Start a new goal</h2><form data-form="goal">' +
    '<div class="row"><div class="field"><label for="g-name">Goal name</label>' +
    '<input id="g-name" name="name" type="text" maxlength="60" placeholder="e.g. New washing machine" required></div>' +
    '<div class="field"><label for="g-target">Target (Rp)</label>' +
    '<input id="g-target" name="target" type="number" min="1000" step="1000" placeholder="5000000" required></div>' +
    '<div class="field"><label for="g-saved">Already saved (Rp)</label>' +
    '<input id="g-saved" name="saved" type="number" min="0" step="1000" value="0"></div></div>' +
    '<div class="field"><label for="g-note">Why this goal? (optional)</label>' +
    '<input id="g-note" name="note" type="text" maxlength="100" placeholder="e.g. The old one leaks"></div>' +
    '<button type="submit">Create goal</button></form></section>';
}

// --- Reports ---------------------------------------------------------------
export function renderReports(state, ui) {
  const ym = ui.month;
  const history = monthHistory(state);
  const rows = history.map((h) => ({ ...h, label: monthShort(h.month) }));
  const totals = monthTotals(state, ym);
  const cats = categoryTotals(state, ym);
  const catRows = Object.entries(cats)
    .map(([name, value]) => ({ name, value, limit: state.budgets[name] || 0 }))
    .sort((a, b) => b.value - a.value);
  const biggest = biggestExpenses(state, ym, 5);
  return '<div class="page-head"><div><h1>Reports</h1>' +
    '<p class="lede">Six months of the household, side by side: what came in, what went out, ' +
    'and where the spending concentrates. June to September are monthly summaries; ' +
    'October and November come straight from the ledger.</p></div>' + monthPicker(state, ym) + '</div>' +
    '<section class="card"><h2>Income vs spending — last six months</h2>' + barsChart(rows) + '</section>' +
    '<section class="card mt"><h2>Month by month</h2><div class="table-scroll"><table>' +
    '<thead><tr><th>Month</th><th class="num">Income</th><th class="num">Spending</th><th class="num">Left</th><th class="num">Savings rate</th></tr></thead><tbody>' +
    history.map((h) => {
      const left = h.income - h.spent;
      return '<tr><td>' + monthLabel(h.month) + '</td><td class="num pos">' + fmtRp(h.income) + '</td>' +
        '<td class="num">' + fmtRp(h.spent) + '</td><td class="num ' + (left >= 0 ? 'pos' : 'neg') + '">' + fmtRp(left) + '</td>' +
        '<td class="num">' + pct(left, h.income) + '%</td></tr>';
    }).join('') + '</tbody></table></div>' +
    '<p class="note">Best month for saving: ' + monthLabel(history.reduce((best, h) =>
      (h.income - h.spent) > (best.income - best.spent) ? h : best).month) + '.</p></section>' +
    '<section class="grid grid-2 mt"><div class="card"><h2>Where ' + monthLabel(ym) + ' went</h2>' +
    '<div class="table-scroll"><table><thead><tr><th>Category</th><th class="num">Spent</th><th class="num">Share</th><th class="num">Budget</th></tr></thead><tbody>' +
    catRows.map((c) => '<tr><td>' + esc(c.name) + '</td><td class="num">' + fmtRp(c.value) + '</td>' +
      '<td class="num">' + pct(c.value, totals.spent) + '%</td><td class="num">' + fmtRp(c.limit) + '</td></tr>').join('') +
    '</tbody></table></div></div>' +
    '<div class="card"><h2>Biggest single payments — ' + monthLabel(ym) + '</h2>' +
    biggest.map((t, i) => '<div class="kv"><span><b>#' + (i + 1) + '</b> ' + esc(t.desc) + '<br><span class="muted small">' +
      dateLabel(t.date) + ' · ' + esc(t.category) + '</span></span><b class="neg">' + fmtRp(t.amount) + '</b></div>').join('') +
    '<p class="note mt">Rent is the household\u2019s largest fixed cost; groceries are the largest cost the family can steer day to day.</p></div></section>';
}
