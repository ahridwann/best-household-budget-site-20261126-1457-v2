// State: what the household has entered, how it is kept, and every
// change the site can make to it. The pages never touch localStorage
// directly — they read this module's state object and call its
// functions, which save after every change.
//
// Storage is guarded: if the browser refuses it (private mode, quota,
// disabled storage), the site keeps working fully in memory instead.

import { CATEGORIES, defaultState } from './data.js';

const STORAGE_KEY = 'household-ledger-v1';

let memoryOnly = false;
let state = loadState();

function loadState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const saved = JSON.parse(raw);
    const fresh = defaultState();
    for (const key of Object.keys(fresh)) {
      if (Array.isArray(saved[key])) fresh[key] = saved[key];
    }
    return fresh;
  } catch {
    memoryOnly = true;
    return defaultState();
  }
}

export function saveState() {
  if (memoryOnly) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    memoryOnly = true;
  }
}

export function getState() {
  return state;
}

export function resetState() {
  state = defaultState();
  saveState();
  return state;
}

export function categoryById(id) {
  return CATEGORIES.find((c) => c.id === id)
    || state.extraCategories.find((c) => c.id === id)
    || { id, label: id, colour: '#8a6d3b' };
}

export function allCategories() {
  return [...CATEGORIES, ...state.extraCategories];
}

// --- totals (the pages read these, never sum by hand) ---

export function incomeTotal() {
  return state.income.reduce((sum, line) => sum + (Number(line.amount) || 0), 0);
}

export function plannedTotal() {
  return state.plan.reduce((sum, line) => sum + (Number(line.amount) || 0), 0);
}

export function leftToAssign() {
  return incomeTotal() - plannedTotal();
}

export function spentTotal() {
  return state.expenses.reduce((sum, e) => sum + (Number(e.amount) || 0), 0);
}

export function spentByCategory(categoryId) {
  return state.expenses
    .filter((e) => e.categoryId === categoryId)
    .reduce((sum, e) => sum + (Number(e.amount) || 0), 0);
}

export function monthAmount(month) {
  // November follows the tracker; the other months keep their figure
  // until the household edits them.
  if (month.amount === null || month.amount === undefined) return spentTotal();
  return Number(month.amount) || 0;
}

export function sixMonthAverage() {
  if (state.months.length === 0) return 0;
  const total = state.months.reduce((sum, m) => sum + monthAmount(m), 0);
  return Math.round(total / state.months.length);
}

export function checklistDone() {
  return state.checklist.filter((item) => item.done).length;
}

// --- changes ---

export function setIncomeAmount(id, amount) {
  const line = state.income.find((l) => l.id === id);
  if (line) line.amount = Math.max(0, Math.floor(amount));
  saveState();
}

export function addIncomeLine(label) {
  const name = (label || '').trim() || 'Extra income';
  state.income.push({ id: 'income-' + Date.now(), label: name, amount: 0, note: '' });
  saveState();
}

export function removeIncomeLine(id) {
  if (state.income.length <= 1) return false;
  state.income = state.income.filter((l) => l.id !== id);
  saveState();
  return true;
}

export function setPlannedAmount(categoryId, amount) {
  const line = state.plan.find((l) => l.categoryId === categoryId);
  if (line) line.amount = Math.max(0, Math.floor(amount));
  saveState();
}

export function addCategory(label, amount) {
  const name = (label || '').trim();
  if (!name) return null;
  const id = 'cat-' + Date.now();
  state.extraCategories.push({ id, label: name, perCapita: 0, colour: '#556b7a' });
  state.plan.push({ categoryId: id, amount: Math.max(0, Math.floor(amount || 0)) });
  saveState();
  return id;
}

export function removeCategory(id) {
  state.extraCategories = state.extraCategories.filter((c) => c.id !== id);
  state.plan = state.plan.filter((l) => l.categoryId !== id);
  state.expenses = state.expenses.filter((e) => e.categoryId !== id);
  saveState();
}

export function addExpense({ date, categoryId, note, amount }) {
  const value = Math.max(0, Math.floor(Number(amount) || 0));
  if (value <= 0) return null;
  const expense = {
    id: 'exp-' + Date.now(),
    date: date || new Date().toISOString().slice(0, 10),
    categoryId: categoryId || 'food',
    note: (note || '').trim() || 'Expense',
    amount: value,
  };
  state.expenses.unshift(expense);
  saveState();
  return expense;
}

export function removeExpense(id) {
  state.expenses = state.expenses.filter((e) => e.id !== id);
  saveState();
}

export function addMoneyToGoal(id, amount) {
  const goal = state.goals.find((g) => g.id === id);
  if (!goal) return;
  goal.saved = Math.max(0, (Number(goal.saved) || 0) + Math.floor(Number(amount) || 0));
  saveState();
}

export function addGoal({ name, target, saved, due }) {
  const title = (name || '').trim();
  if (!title) return null;
  const goal = {
    id: 'goal-' + Date.now(),
    name: title,
    target: Math.max(1, Math.floor(Number(target) || 0)),
    saved: Math.max(0, Math.floor(Number(saved) || 0)),
    due: due || '',
    note: '',
  };
  state.goals.push(goal);
  saveState();
  return goal;
}

export function removeGoal(id) {
  state.goals = state.goals.filter((g) => g.id !== id);
  saveState();
}

export function setMonthAmount(key, amount) {
  const month = state.months.find((m) => m.key === key);
  if (month) month.amount = Math.max(0, Math.floor(amount));
  saveState();
}

export function toggleChecklist(id) {
  const item = state.checklist.find((c) => c.id === id);
  if (item) item.done = !item.done;
  saveState();
}
