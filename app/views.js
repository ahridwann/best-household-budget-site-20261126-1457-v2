// One renderer per page. Each takes the state and returns the HTML
// for #view; main.js drops it in and wires the events. Nothing here
// talks to the network or to storage — state.js owns both.

import { BPS_SOURCE, BPS_YEAR, NATIONAL_SERIES, PER_CAPITA_TOTAL, TIPS } from './data.js';
import { formatRupiah, formatShare } from './format.js';
import {
  allCategories,
  categoryById,
  checklistDone,
  incomeTotal,
  leftToAssign,
  monthAmount,
  plannedTotal,
  sixMonthAverage,
  spentByCategory,
  spentTotal,
} from './state.js';
import { barsSVG, donutSVG, planBarSVG } from './charts.js';

function sourceNote() {
  return `<p class="source">Figures: ${BPS_SOURCE} (${BPS_YEAR}). The example household has four people, so household figures are the per-person figures times four.</p>`;
}

function progressBar(saved, target) {
  const pct = target > 0 ? Math.min(100, Math.round((saved / target) * 100)) : 0;
  return `<div class="progress" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><span style="width:${pct}%"></span></div>`;
}

function goalCard(goal, withForm) {
  const pct = goal.target > 0 ? Math.min(100, Math.round((goal.saved / goal.target) * 100)) : 0;
  const form = withForm ? `
    <form class="add-money" data-action="add-money" data-id="${goal.id}">
      <label>Add money <input type="number" name="amount" min="0" step="1000" inputmode="numeric" placeholder="0" required></label>
      <button type="submit">Add</button>
    </form>
    <button class="linklike" type="button" data-action="remove-goal" data-id="${goal.id}">Remove this goal</button>` : '';
  return `<article class="goal-card">
    <h3>${escapeHtml(goal.name)}</h3>
    <p class="goal-amounts"><strong>${formatRupiah(goal.saved)}</strong> saved of ${formatRupiah(goal.target)} <span class="muted">(${pct}%)</span></p>
    ${progressBar(goal.saved, goal.target)}
    <p class="muted">${goal.due ? 'Target date: ' + escapeHtml(goal.due) : 'No target date set.'}${goal.note ? ' ' + escapeHtml(goal.note) : ''}</p>
    ${form}
  </article>`;
}

export function escapeHtml(text) {
  return String(text ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// --- Overview ---

export function viewOverview(state) {
  const income = incomeTotal();
  const planned = plannedTotal();
  const spent = spentTotal();
  const left = leftToAssign();
  const slices = state.plan.map((line) => {
    const category = categoryById(line.categoryId);
    return { label: category.label, value: line.amount, colour: category.colour };
  });
  const legend = slices.map((slice) => {
    const share = planned > 0 ? slice.value / planned : 0;
    return `<li><span class="dot" style="background:${slice.colour}"></span>${escapeHtml(slice.label)} <span class="muted">${formatShare(share)} · ${formatRupiah(slice.value)}</span></li>`;
  }).join('');
  const bars = state.plan.map((line) => {
    const category = categoryById(line.categoryId);
    const spentIn = spentByCategory(line.categoryId);
    return `<li class="plan-row">
      <span class="plan-label">${escapeHtml(category.label)}</span>
      ${planBarSVG(line.amount, spentIn, category.colour)}
      <span class="plan-numbers">${formatRupiah(spentIn)} spent of ${formatRupiah(line.amount)} planned</span>
    </li>`;
  }).join('');
  const goalsPreview = state.goals.slice(0, 2).map((goal) => goalCard(goal, false)).join('');
  const recent = state.expenses.slice(0, 5).map((expense) => {
    const category = categoryById(expense.categoryId);
    return `<li><span>${escapeHtml(expense.note)}</span><span class="muted">${escapeHtml(category.label)} · ${escapeHtml(expense.date)}</span><strong>${formatRupiah(expense.amount)}</strong></li>`;
  }).join('');
  return `
  <section class="hero">
    <h1>Your household, on one page.</h1>
    <p class="lede">November 2026 for a family of four. Income, plan, spending and savings — checked against the real Indonesian average, and editable everywhere.</p>
  </section>
  <section class="cards" aria-label="Month summary">
    <div class="card"><span class="card-label">Monthly income</span><strong class="card-value">${formatRupiah(income)}</strong><span class="muted">set to match spending, so the example balances</span></div>
    <div class="card"><span class="card-label">Planned spending</span><strong class="card-value">${formatRupiah(planned)}</strong><span class="muted">across ${state.plan.length} categories</span></div>
    <div class="card"><span class="card-label">Spent so far</span><strong class="card-value">${formatRupiah(spent)}</strong><span class="muted">${state.expenses.length} expenses logged</span></div>
    <div class="card ${left < 0 ? 'card-alert' : ''}"><span class="card-label">Left to assign</span><strong class="card-value">${formatRupiah(left)}</strong><span class="muted">${left < 0 ? 'Over budget — trim a category.' : left === 0 ? 'Every rupiah has a job.' : 'Still unassigned.'}</span></div>
  </section>
  <section class="split">
    <div class="panel">
      <h2>Where the plan goes</h2>
      <div class="donut-wrap">${donutSVG(slices, 200)}<ul class="legend">${legend}</ul></div>
      ${sourceNote()}
    </div>
    <div class="panel">
      <h2>Spent vs planned</h2>
      <ul class="plan-list">${bars}</ul>
      <p><a class="button" href="#/tracker">Log an expense</a> <a class="button button-ghost" href="#/planner">Adjust the plan</a></p>
    </div>
  </section>
  <section class="split">
    <div class="panel">
      <h2>Goals at a glance</h2>
      <div class="goal-grid">${goalsPreview}</div>
      <p><a href="#/goals">See all goals →</a></p>
    </div>
    <div class="panel">
      <h2>Recent expenses</h2>
      <ul class="expense-list">${recent}</ul>
      <p><a href="#/tracker">See all expenses →</a></p>
    </div>
  </section>`;
}

// --- Planner ---

export function viewPlanner(state) {
  const income = incomeTotal();
  const planned = plannedTotal();
  const left = leftToAssign();
  const incomeRows = state.income.map((line) => `
    <li class="edit-row">
      <label>${escapeHtml(line.label)}<input type="number" data-field="income" data-id="${line.id}" value="${line.amount}" min="0" step="1000" inputmode="numeric"></label>
      ${state.income.length > 1 ? `<button class="linklike" type="button" data-action="remove-income" data-id="${line.id}">Remove</button>` : ''}
    </li>`).join('');
  const planRows = state.plan.map((line) => {
    const category = categoryById(line.categoryId);
    const share = planned > 0 ? line.amount / planned : 0;
    const removable = state.extraCategories.some((c) => c.id === line.categoryId);
    return `<li class="edit-row">
      <span class="dot" style="background:${category.colour}"></span>
      <label>${escapeHtml(category.label)} <span class="muted" id="share-${line.categoryId}">${formatShare(share)}</span><input type="number" data-field="plan" data-id="${line.categoryId}" value="${line.amount}" min="0" step="1000" inputmode="numeric"></label>
      ${removable ? `<button class="linklike" type="button" data-action="remove-category" data-id="${line.categoryId}">Remove</button>` : ''}
    </li>`;
  }).join('');
  const slices = state.plan.map((line) => {
    const category = categoryById(line.categoryId);
    return { label: category.label, value: line.amount, colour: category.colour };
  });
  return `
  <h1>Monthly budget planner</h1>
  <p class="lede">Set what comes in and what each category may spend. Totals recompute as you type; the plan is balanced when left to assign reaches zero.</p>
  <section class="panel" aria-label="Plan summary">
    <div class="cards">
      <div class="card"><span class="card-label">Income</span><strong class="card-value" id="income-total">${formatRupiah(income)}</strong></div>
      <div class="card"><span class="card-label">Planned</span><strong class="card-value" id="planned-total">${formatRupiah(planned)}</strong></div>
      <div class="card ${left < 0 ? 'card-alert' : ''}"><span class="card-label">Left to assign</span><strong class="card-value" id="left-assign">${formatRupiah(left)}</strong></div>
    </div>
    <div class="donut-wrap" id="plan-donut">${donutSVG(slices, 170)}</div>
  </section>
  <section class="split">
    <div class="panel">
      <h2>Income</h2>
      <ul class="edit-list">${incomeRows}</ul>
      <form class="inline-form" data-action="add-income">
        <label>New income line <input type="text" name="label" placeholder="e.g. Weekend stall" required></label>
        <button type="submit">Add income</button>
      </form>
    </div>
    <div class="panel">
      <h2>Planned spending</h2>
      <ul class="edit-list">${planRows}</ul>
      <form class="inline-form" data-action="add-category">
        <label>New category <input type="text" name="label" placeholder="e.g. School fees" required></label>
        <label>Monthly amount <input type="number" name="amount" min="0" step="1000" inputmode="numeric" value="0"></label>
        <button type="submit">Add category</button>
      </form>
    </div>
  </section>
  ${sourceNote()}
  <p><button class="button button-ghost" type="button" data-action="reset">Reset the example household</button></p>`;
}

// --- Tracker ---

export function viewTracker(state) {
  const spent = spentTotal();
  const options = allCategories().map((c) => `<option value="${c.id}">${escapeHtml(c.label)}</option>`).join('');
  const byCategory = allCategories().map((category) => {
    const amount = spentByCategory(category.id);
    if (amount <= 0) return '';
    return `<li><span class="dot" style="background:${category.colour}"></span>${escapeHtml(category.label)} <strong>${formatRupiah(amount)}</strong></li>`;
  }).join('');
  const rows = state.expenses.map((expense) => {
    const category = categoryById(expense.categoryId);
    return `<li>
      <span>${escapeHtml(expense.note)}</span>
      <span class="muted">${escapeHtml(category.label)} · ${escapeHtml(expense.date)}</span>
      <strong>${formatRupiah(expense.amount)}</strong>
      <button class="linklike" type="button" data-action="remove-expense" data-id="${expense.id}">Remove</button>
    </li>`;
  }).join('');
  return `
  <h1>Expense tracker</h1>
  <p class="lede">Log what the household actually spends. The totals below — and November on the Trends page — move with every entry.</p>
  <section class="cards" aria-label="Spending totals">
    <div class="card"><span class="card-label">Spent in November</span><strong class="card-value">${formatRupiah(spent)}</strong><span class="muted">${state.expenses.length} expenses logged</span></div>
    <div class="card"><span class="card-label">Planned for November</span><strong class="card-value">${formatRupiah(plannedTotal())}</strong><span class="muted">${formatRupiah(plannedTotal() - spent)} still inside the plan</span></div>
  </section>
  <section class="split">
    <div class="panel">
      <h2>Add an expense</h2>
      <form class="stack-form" data-action="add-expense">
        <label>Date <input type="date" name="date" value="2026-11-27" required></label>
        <label>Category <select name="category">${options}</select></label>
        <label>What was it? <input type="text" name="note" placeholder="e.g. Rice, 5 kg" required></label>
        <label>Amount (Rp) <input type="number" name="amount" min="0" step="1000" inputmode="numeric" placeholder="0" required></label>
        <button type="submit">Add expense</button>
      </form>
    </div>
    <div class="panel">
      <h2>By category</h2>
      <ul class="legend">${byCategory || '<li class="muted">Nothing logged yet.</li>'}</ul>
    </div>
  </section>
  <section class="panel">
    <h2>All expenses</h2>
    <ul class="expense-list">${rows || '<li class="muted">No expenses yet — add the first one above.</li>'}</ul>
  </section>`;
}

// --- Goals ---

export function viewGoals(state) {
  const cards = state.goals.map((goal) => goalCard(goal, true)).join('');
  return `
  <h1>Savings goals</h1>
  <p class="lede">Money with a name and a date. Add to a goal whenever there is something spare — even a small amount moves the bar.</p>
  <div class="goal-grid">${cards || '<p class="muted">No goals yet — add the first one below.</p>'}</div>
  <section class="panel">
    <h2>Add a goal</h2>
    <form class="stack-form" data-action="add-goal">
      <label>Goal name <input type="text" name="name" placeholder="e.g. New roof" required></label>
      <label>Target amount (Rp) <input type="number" name="target" min="0" step="1000" inputmode="numeric" placeholder="0" required></label>
      <label>Already saved (Rp) <input type="number" name="saved" min="0" step="1000" inputmode="numeric" value="0"></label>
      <label>Target date <input type="date" name="due"></label>
      <button type="submit">Add goal</button>
    </form>
  </section>`;
}

// --- Trends ---

export function viewTrends(state, selectedKey) {
  const entries = state.months.map((month) => ({
    key: month.key,
    label: month.label,
    value: monthAmount(month),
    colour: month.key === 'nov' ? '#b45309' : '#0f766e',
    note: month.amount === null ? 'follows the tracker' : '',
  }));
  const average = sixMonthAverage();
  const selected = selectedKey ? state.months.find((m) => m.key === selectedKey) : null;
  const editor = selected ? `
    <form class="inline-form" data-action="save-month" data-id="${selected.key}">
      <label>Edit ${escapeHtml(selected.label)} (Rp) <input type="number" name="amount" min="0" step="1000" inputmode="numeric" value="${monthAmount(selected)}" required></label>
      <button type="submit">Save month</button>
      <span class="muted">${selected.amount === null ? 'November follows the tracker until you set it by hand.' : 'June–October start at the national average — replace them with your real months.'}</span>
    </form>` : '<p class="muted">Tap any bar to edit that month.</p>';
  const series = NATIONAL_SERIES.map((point) => `<li><strong>${escapeHtml(point.label)}</strong> — ${formatRupiah(point.value)} per person per month <span class="muted">(${escapeHtml(point.note)})</span></li>`).join('');
  return `
  <h1>Monthly trend</h1>
  <p class="lede">Six months of household spending. June–October start at the national average for a family of four; November is your real month, from the tracker.</p>
  <section class="panel">
    <div class="cards">
      <div class="card"><span class="card-label">6-month average</span><strong class="card-value">${formatRupiah(average)}</strong><span class="muted">per month, Jun–Nov 2026</span></div>
      <div class="card"><span class="card-label">November (tracker)</span><strong class="card-value">${formatRupiah(monthAmount(state.months[5]))}</strong><span class="muted">logged so far this month</span></div>
    </div>
    ${barsSVG(entries)}
    ${editor}
  </section>
  <section class="panel">
    <h2>The national picture</h2>
    <p>Average monthly spending per person in Indonesia has more than tripled since 2010. The example household — four people at the March 2024 average — spends ${formatRupiah(PER_CAPITA_TOTAL * 4)} a month.</p>
    <ul class="series">${series}</ul>
    <p class="source">Source: ${BPS_SOURCE} (${BPS_YEAR}); March 2025 from the same series; March 2026 as reproduced by ARC Institute 2026.</p>
  </section>`;
}

// --- Tips ---

export function viewTips(state) {
  const done = checklistDone();
  const total = state.checklist.length;
  const tips = TIPS.map((tip, i) => `<article class="tip"><h3>${i + 1}. ${escapeHtml(tip.title)}</h3><p>${escapeHtml(tip.text)}</p></article>`).join('');
  const checks = state.checklist.map((item) => `
    <li><label><input type="checkbox" data-check="${item.id}" ${item.done ? 'checked' : ''}> ${escapeHtml(item.text)}</label></li>`).join('');
  return `
  <h1>Tips &amp; checklist</h1>
  <p class="lede">Eight habits that keep a household budget working, and a checklist to run through at the start of each month.</p>
  <section class="panel">
    <h2>Monthly checklist — <span id="check-count">${done} of ${total} done</span></h2>
    <ul class="check-list">${checks}</ul>
  </section>
  <section class="tips-grid">${tips}</section>
  ${sourceNote()}`;
}

export const ROUTES = {
  '/': viewOverview,
  '/planner': viewPlanner,
  '/tracker': viewTracker,
  '/goals': viewGoals,
  '/trends': viewTrends,
  '/tips': viewTips,
};
