// RumahKas — the router and the wiring. Hash routes pick a page; one
// delegated listener on the view handles every button and form.
import { loadState, saveState, resetState, addTransaction, updateTransaction, deleteTransaction,
  setBudgetLimit, toggleBillPaid, addBill, deleteBill, addToGoal, addGoal } from './store.js';
import { renderDashboard, renderTransactions, renderBudgets, renderBills, renderGoals, renderReports } from './views.js';
import { todayIso } from './format.js';

const view = document.getElementById('view');
const navLinks = [...document.querySelectorAll('[data-nav]')];

let state = loadState();
const ui = {
  month: state.month,
  txCategory: '',
  txSearch: '',
  editingId: null,
};

const PAGES = {
  dashboard: renderDashboard,
  transactions: renderTransactions,
  budgets: renderBudgets,
  bills: renderBills,
  goals: renderGoals,
  reports: renderReports,
};

function currentRoute() {
  const hash = location.hash.replace(/^#\/?/, '').split('?')[0];
  return PAGES[hash] ? hash : 'dashboard';
}

function render() {
  const route = currentRoute();
  view.innerHTML = PAGES[route](state, ui);
  navLinks.forEach((a) => a.classList.toggle('active', a.dataset.nav === route));
  const heading = view.querySelector('h1');
  if (heading) document.title = heading.textContent + ' — RumahKas';
  window.scrollTo(0, 0);
}

function rerender() {
  saveState(state);
  render();
}

view.addEventListener('click', (event) => {
  const target = event.target.closest('[data-action]');
  if (!target) return;
  const action = target.dataset.action;

  if (action === 'edit-tx') {
    ui.editingId = target.dataset.id;
    render();
    const form = view.querySelector('[data-form="tx"]');
    if (form) form.scrollIntoView({ block: 'start' });
  }
  if (action === 'cancel-edit') {
    ui.editingId = null;
    render();
  }
  if (action === 'delete-tx') {
    const row = state.transactions.find((t) => t.id === target.dataset.id);
    if (row && confirm('Delete "' + row.desc + '" from the ledger?')) {
      deleteTransaction(state, row.id);
      ui.editingId = null;
      rerender();
    }
  }
  if (action === 'clear-filters') {
    ui.txCategory = '';
    ui.txSearch = '';
    render();
  }
  if (action === 'reset-demo') {
    if (confirm('Restore the Hartono household\u2019s original October and November ledger? Your changes will be lost.')) {
      state = resetState();
      ui.month = state.month;
      ui.editingId = null;
      ui.txCategory = '';
      ui.txSearch = '';
      rerender();
    }
  }
  if (action === 'save-limit') {
    const input = view.querySelector('input[data-limit="' + target.dataset.category + '"]');
    const limit = Number(input.value);
    if (Number.isFinite(limit) && limit >= 0) {
      setBudgetLimit(state, target.dataset.category, limit);
      rerender();
    }
  }
  if (action === 'toggle-bill') {
    toggleBillPaid(state, target.dataset.id, todayIso());
    rerender();
  }
  if (action === 'delete-bill') {
    const bill = state.bills.find((b) => b.id === target.dataset.id);
    if (bill && confirm('Delete the bill "' + bill.name + '"?')) {
      deleteBill(state, bill.id);
      rerender();
    }
  }
});

view.addEventListener('change', (event) => {
  const target = event.target;
  if (target.matches('[data-action="pick-month"]')) {
    ui.month = target.value;
    state.month = target.value;
    saveState(state);
    render();
  }
  if (target.matches('[data-input="tx-category"]')) {
    ui.txCategory = target.value;
    render();
  }
});

view.addEventListener('input', (event) => {
  const target = event.target;
  if (target.matches('[data-input="tx-search"]')) {
    ui.txSearch = target.value;
    // Re-rendering on each keystroke would lose focus, so only the table
    // section is refreshed through a full render that keeps the search box.
    const pos = target.selectionStart;
    render();
    const again = view.querySelector('[data-input="tx-search"]');
    if (again) { again.focus(); again.setSelectionRange(pos, pos); }
  }
});

view.addEventListener('submit', (event) => {
  event.preventDefault();
  const form = event.target;
  const kind = form.dataset.form;
  const data = new FormData(form);

  if (kind === 'tx') {
    const fields = {
      date: String(data.get('date') || todayIso()),
      desc: String(data.get('desc') || ''),
      category: String(data.get('category') || 'Groceries'),
      kind: String(data.get('kind') || 'expense'),
      amount: Math.abs(Number(data.get('amount')) || 0),
    };
    if (!fields.desc || !fields.amount) return;
    const editing = form.dataset.editing;
    if (editing) updateTransaction(state, editing, fields); else addTransaction(state, fields);
    ui.editingId = null;
    ui.month = fields.date.slice(0, 7);
    state.month = ui.month;
    rerender();
  }
  if (kind === 'bill') {
    const fields = {
      name: String(data.get('name') || ''),
      amount: Math.abs(Number(data.get('amount')) || 0),
      dueDay: Math.min(31, Math.max(1, Number(data.get('dueDay')) || 15)),
      note: String(data.get('note') || ''),
    };
    if (!fields.name || !fields.amount) return;
    addBill(state, fields);
    rerender();
  }
  if (kind === 'goal-add') {
    const amount = Math.abs(Number(data.get('amount')) || 0);
    if (!amount) return;
    addToGoal(state, form.dataset.id, amount);
    rerender();
  }
  if (kind === 'goal') {
    const fields = {
      name: String(data.get('name') || ''),
      target: Math.abs(Number(data.get('target')) || 0),
      saved: Math.abs(Number(data.get('saved')) || 0),
      note: String(data.get('note') || ''),
    };
    if (!fields.name || !fields.target) return;
    addGoal(state, fields);
    rerender();
  }
});

window.addEventListener('hashchange', () => {
  ui.editingId = null;
  render();
});

render();
