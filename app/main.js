// Router and event wiring. The pages are plain HTML strings from
// views.js; this module puts the right one in #view, then listens for
// everything the pages can do — typing an amount, submitting a form,
// tapping a chart bar, ticking the checklist — and updates the state.
//
// Amount edits update only the summary numbers, never the whole page,
// so typing never steals the cursor.

import { ROUTES } from './views.js';
import {
  addCategory,
  addExpense,
  addGoal,
  addIncomeLine,
  addMoneyToGoal,
  categoryById,
  checklistDone,
  getState,
  incomeTotal,
  leftToAssign,
  plannedTotal,
  removeCategory,
  removeExpense,
  removeGoal,
  removeIncomeLine,
  resetState,
  setIncomeAmount,
  setMonthAmount,
  setPlannedAmount,
  toggleChecklist,
} from './state.js';
import { formatRupiah, formatShare, parseAmount } from './format.js';
import { donutSVG } from './charts.js';

const view = document.getElementById('view');
const nav = document.getElementById('nav');
let selectedMonth = null;

function routeKey() {
  const hash = window.location.hash || '#/';
  const key = hash.slice(1).split('?')[0] || '/';
  return ROUTES[key] ? key : '/';
}

function render() {
  const key = routeKey();
  const state = getState();
  view.innerHTML = ROUTES[key](state, key === '/trends' ? selectedMonth : null);
  for (const link of nav.querySelectorAll('a')) {
    link.classList.toggle('active', link.getAttribute('href') === '#' + key);
  }
  window.scrollTo(0, 0);
}

// Recompute the planner's summary after an amount edit, without
// touching the inputs the person is typing in.
function updatePlannerSummary() {
  const state = getState();
  const income = incomeTotal();
  const planned = plannedTotal();
  const left = leftToAssign();
  const setText = (id, text) => {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
  };
  setText('income-total', formatRupiah(income));
  setText('planned-total', formatRupiah(planned));
  setText('left-assign', formatRupiah(left));
  const leftCard = document.getElementById('left-assign');
  if (leftCard) leftCard.closest('.card').classList.toggle('card-alert', left < 0);
  for (const line of state.plan) {
    const share = planned > 0 ? line.amount / planned : 0;
    setText('share-' + line.categoryId, formatShare(share));
  }
  const donut = document.getElementById('plan-donut');
  if (donut) {
    donut.innerHTML = donutSVG(state.plan.map((line) => {
      const category = categoryById(line.categoryId);
      return { label: category.label, value: line.amount, colour: category.colour };
    }), 170);
  }
}

document.addEventListener('input', (event) => {
  const field = event.target.closest('[data-field]');
  if (!field) return;
  const amount = parseAmount(field.value);
  if (field.dataset.field === 'income') setIncomeAmount(field.dataset.id, amount);
  if (field.dataset.field === 'plan') setPlannedAmount(field.dataset.id, amount);
  updatePlannerSummary();
});

document.addEventListener('submit', (event) => {
  const form = event.target.closest('form[data-action]');
  if (!form) return;
  event.preventDefault();
  const data = new FormData(form);
  const action = form.dataset.action;
  if (action === 'add-expense') {
    addExpense({ date: data.get('date'), categoryId: data.get('category'), note: data.get('note'), amount: parseAmount(data.get('amount')) });
  }
  if (action === 'add-goal') {
    addGoal({ name: data.get('name'), target: parseAmount(data.get('target')), saved: parseAmount(data.get('saved')), due: data.get('due') });
  }
  if (action === 'add-money') {
    addMoneyToGoal(form.dataset.id, parseAmount(data.get('amount')));
  }
  if (action === 'add-category') {
    addCategory(data.get('label'), parseAmount(data.get('amount')));
  }
  if (action === 'add-income') {
    addIncomeLine(data.get('label'));
  }
  if (action === 'save-month') {
    setMonthAmount(form.dataset.id, parseAmount(data.get('amount')));
    selectedMonth = null;
  }
  render();
});

document.addEventListener('click', (event) => {
  const bar = event.target.closest('.bar[data-month]');
  if (bar) {
    selectedMonth = bar.dataset.month;
    render();
    return;
  }
  const button = event.target.closest('[data-action]');
  if (!button) return;
  const action = button.dataset.action;
  if (action === 'remove-expense') removeExpense(button.dataset.id);
  if (action === 'remove-goal') removeGoal(button.dataset.id);
  if (action === 'remove-category') removeCategory(button.dataset.id);
  if (action === 'remove-income') removeIncomeLine(button.dataset.id);
  if (action === 'reset') {
    if (!button.dataset.armed) {
      button.dataset.armed = '1';
      button.textContent = 'Click again to reset everything';
      window.setTimeout(() => {
        delete button.dataset.armed;
        button.textContent = 'Reset the example household';
      }, 4000);
      return;
    }
    resetState();
    selectedMonth = null;
  }
  render();
});

document.addEventListener('change', (event) => {
  const box = event.target.closest('[data-check]');
  if (!box) return;
  toggleChecklist(box.dataset.check);
  const state = getState();
  const count = document.getElementById('check-count');
  if (count) count.textContent = `${checklistDone()} of ${state.checklist.length} done`;
});

window.addEventListener('hashchange', () => {
  selectedMonth = null;
  render();
});

render();
