// RumahKas — the household's state: load the seed once, then keep every
// change in localStorage so the ledger survives a reload. All maths lives here.
import { BUDGET_LIMITS, BILLS, GOALS, HISTORY, TRANSACTIONS } from './data.js';

const KEY = 'rumahkas-v1';
export const CURRENT_MONTH = '2026-11';

function seed() {
  return {
    month: CURRENT_MONTH,
    transactions: TRANSACTIONS.map((t) => ({ ...t })),
    budgets: { ...BUDGET_LIMITS },
    bills: BILLS.map((b) => ({ ...b })),
    goals: GOALS.map((g) => ({ ...g })),
    history: HISTORY.map((h) => ({ ...h })),
    nextId: 100,
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.transactions)) return parsed;
    }
  } catch (err) { /* a corrupt store falls back to the seed */ }
  const fresh = seed();
  saveState(fresh);
  return fresh;
}

export function saveState(state) {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (err) { /* storage full: keep going in memory */ }
}

export function resetState() {
  const fresh = seed();
  saveState(fresh);
  return fresh;
}

// --- Month maths ---------------------------------------------------------
export function monthTransactions(state, ym) {
  return state.transactions
    .filter((t) => t.date.slice(0, 7) === ym)
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

export function monthTotals(state, ym) {
  let income = 0;
  let spent = 0;
  for (const t of state.transactions) {
    if (t.date.slice(0, 7) !== ym) continue;
    if (t.amount >= 0) income += t.amount; else spent += -t.amount;
  }
  return { income, spent, left: income - spent };
}

export function categoryTotals(state, ym) {
  const totals = {};
  for (const t of state.transactions) {
    if (t.date.slice(0, 7) !== ym || t.amount >= 0) continue;
    totals[t.category] = (totals[t.category] || 0) + -t.amount;
  }
  return totals;
}

export function monthHistory(state) {
  // Earlier months come from the summary table; October and November are
  // computed live from the ledger so the chart can never disagree with it.
  const rows = state.history.map((h) => ({ ...h }));
  for (const ym of ['2026-10', '2026-11']) {
    const t = monthTotals(state, ym);
    rows.push({ month: ym, income: t.income, spent: t.spent });
  }
  return rows.sort((a, b) => (a.month < b.month ? -1 : 1));
}

export function availableMonths(state) {
  const months = new Set(state.transactions.map((t) => t.date.slice(0, 7)));
  return [...months].sort().reverse();
}

// --- Ledger edits --------------------------------------------------------
export function addTransaction(state, fields) {
  const tx = {
    id: 'u' + state.nextId++,
    date: fields.date,
    desc: fields.desc.trim(),
    category: fields.category,
    amount: fields.kind === 'income' ? Math.abs(fields.amount) : -Math.abs(fields.amount),
  };
  state.transactions.push(tx);
  saveState(state);
  return tx;
}

export function updateTransaction(state, id, fields) {
  const tx = state.transactions.find((t) => t.id === id);
  if (!tx) return null;
  tx.date = fields.date;
  tx.desc = fields.desc.trim();
  tx.category = fields.category;
  tx.amount = fields.kind === 'income' ? Math.abs(fields.amount) : -Math.abs(fields.amount);
  saveState(state);
  return tx;
}

export function deleteTransaction(state, id) {
  state.transactions = state.transactions.filter((t) => t.id !== id);
  saveState(state);
}

export function setBudgetLimit(state, category, limit) {
  state.budgets[category] = Math.max(0, Math.round(limit));
  saveState(state);
}

export function toggleBillPaid(state, id, paidDate) {
  const bill = state.bills.find((b) => b.id === id);
  if (!bill) return;
  bill.paid = !bill.paid;
  bill.paidDate = bill.paid ? paidDate : null;
  saveState(state);
}

export function addBill(state, fields) {
  const bill = {
    id: 'b' + state.nextId++,
    name: fields.name.trim(),
    amount: Math.abs(fields.amount),
    dueDay: fields.dueDay,
    paid: false,
    paidDate: null,
    note: fields.note.trim(),
  };
  state.bills.push(bill);
  saveState(state);
  return bill;
}

export function deleteBill(state, id) {
  state.bills = state.bills.filter((b) => b.id !== id);
  saveState(state);
}

export function addToGoal(state, id, amount) {
  const goal = state.goals.find((g) => g.id === id);
  if (!goal) return;
  goal.saved = Math.min(goal.target, goal.saved + Math.abs(amount));
  saveState(state);
}

export function addGoal(state, fields) {
  const goal = {
    id: 'g' + state.nextId++,
    name: fields.name.trim(),
    target: Math.abs(fields.target),
    saved: Math.abs(fields.saved || 0),
    note: fields.note.trim(),
  };
  state.goals.push(goal);
  saveState(state);
  return goal;
}

export function biggestExpenses(state, ym, count) {
  return monthTransactions(state, ym)
    .filter((t) => t.amount < 0)
    .sort((a, b) => a.amount - b.amount)
    .slice(0, count);
}
