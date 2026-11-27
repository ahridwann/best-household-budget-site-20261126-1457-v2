// The figures and the default household. Everything on the site that
// is a number starts here, so the pages always agree with each other.
//
// Source: BPS — Statistics Indonesia, "Pengeluaran untuk Konsumsi
// Penduduk Indonesia", Susenas March 2024: average monthly expenditure
// per person. The seven groups below add up exactly to the published
// total of Rp 1,500,556. The example household has four people (the
// average household size, Susenas 2024), so its figures are the
// per-person figures times four. Food is published as Rp 751,789 in
// one BPS summary and Rp 751,790 in the table used here — a one-rupiah
// rounding difference; the table value keeps the seven groups summing
// exactly to the total.

export const BPS_SOURCE =
  'BPS — Statistics Indonesia, Pengeluaran untuk Konsumsi Penduduk ' +
  'Indonesia, Susenas March 2024';
export const BPS_YEAR = 'March 2024';
export const HOUSEHOLD_SIZE = 4;
export const PER_CAPITA_TOTAL = 1500556;

export const CATEGORIES = [
  { id: 'food', label: 'Food', perCapita: 751790, colour: '#b45309' },
  { id: 'housing', label: 'Housing & facilities', perCapita: 391751, colour: '#0f766e' },
  { id: 'goods', label: 'Goods & services', perCapita: 180325, colour: '#4d7c0f' },
  { id: 'clothing', label: 'Clothing & footwear', perCapita: 35457, colour: '#8a6d3b' },
  { id: 'durable', label: 'Durable goods', perCapita: 52545, colour: '#946b2d' },
  { id: 'taxes', label: 'Taxes & insurance', perCapita: 60362, colour: '#556b7a' },
  { id: 'parties', label: 'Parties & ceremonies', perCapita: 28326, colour: '#b3546e' },
];

export function householdAmount(perCapita) {
  return perCapita * HOUSEHOLD_SIZE;
}

export const DEFAULT_INCOME = [
  { id: 'income-1', label: 'Monthly household income', amount: 6002224, note: 'Set equal to monthly spending, so the example balances.' },
];

export const DEFAULT_PLAN = CATEGORIES.map((category) => ({
  categoryId: category.id,
  amount: householdAmount(category.perCapita),
}));

export const DEFAULT_EXPENSES = [
  { id: 'exp-1', date: '2026-11-07', categoryId: 'food', note: 'Weekly market shopping', amount: 1250000 },
  { id: 'exp-2', date: '2026-11-09', categoryId: 'food', note: 'Rice, cooking oil & gas', amount: 685000 },
  { id: 'exp-3', date: '2026-11-03', categoryId: 'housing', note: 'Electricity bill', amount: 486200 },
  { id: 'exp-4', date: '2026-11-05', categoryId: 'housing', note: 'Water bill', amount: 185400 },
  { id: 'exp-5', date: '2026-11-02', categoryId: 'goods', note: 'Internet subscription', amount: 375000 },
  { id: 'exp-6', date: '2026-11-10', categoryId: 'goods', note: 'School term fees (instalment)', amount: 200000 },
  { id: 'exp-7', date: '2026-11-12', categoryId: 'goods', note: 'Fuel & transport', amount: 146300 },
];

export const DEFAULT_GOALS = [
  { id: 'goal-1', name: 'Emergency fund', target: 18006672, saved: 6002224, due: '2027-05-31', note: 'Three months of spending, for the unexpected.' },
  { id: 'goal-2', name: 'New motorcycle', target: 20000000, saved: 4500000, due: '2027-08-31', note: 'Replace the old bike before it gives up.' },
  { id: 'goal-3', name: 'School term fees', target: 3500000, saved: 1250000, due: '2026-12-20', note: 'Next term, due before the holidays.' },
];

// June–October stand at the national average household figure, so the
// chart has something to show before a household types its own months;
// November follows the tracker, and moves as expenses are logged.
export const DEFAULT_MONTHS = [
  { key: 'jun', label: 'Jun 2026', amount: 6002224, fixed: true },
  { key: 'jul', label: 'Jul 2026', amount: 6002224, fixed: true },
  { key: 'aug', label: 'Aug 2026', amount: 6002224, fixed: true },
  { key: 'sep', label: 'Sep 2026', amount: 6002224, fixed: true },
  { key: 'oct', label: 'Oct 2026', amount: 6002224, fixed: true },
  { key: 'nov', label: 'Nov 2026', amount: null, fixed: false },
];

export const NATIONAL_SERIES = [
  { label: '2010', value: 494845, note: 'Susenas 2010' },
  { label: 'Mar 2024', value: 1500556, note: 'Susenas March 2024' },
  { label: 'Mar 2025', value: 1569088, note: 'Susenas March 2025' },
  { label: 'Mar 2026', value: 1657281, note: 'ARC Institute 2026, reproducing BPS' },
];

export const TIPS = [
  { title: 'Pay yourself first', text: 'Move the savings amount on payday, before any spending. What stays in the account is what you may spend — not the other way round.' },
  { title: 'Shop with a list, once a week', text: 'One planned market trip beats five small ones. The list is the budget; anything not on it waits until next week.' },
  { title: 'Cook in batches', text: 'Two big cooking sessions a week cost less than daily takeaway, and the leftovers cover lunch. Food is half the budget — this is where the money is.' },
  { title: 'The 24-hour rule', text: 'Anything that is not food, a bill or a repair waits a day. Most wants fade by morning; the ones that do not are the ones worth buying.' },
  { title: 'Read the meter, not just the bill', text: 'Compare this month\u2019s electricity and water use with last month\u2019s. A jump you cannot explain is usually a leak, a pump or an appliance left running.' },
  { title: 'One money night a week', text: 'Fifteen minutes, same time each week: check what came in, what went out, and what is left. A household that talks about money argues about it less.' },
  { title: 'Round the change into the fund', text: 'Every time an expense comes in under its plan, move the difference to the emergency fund. Small amounts, moved often, become the fund.' },
  { title: 'Re-plan when income moves', text: 'A raise, a lost shift, a new bill — any of them means the plan changes the same week. A plan that never changes is a plan nobody follows.' },
];

export const CHECKLIST = [
  { id: 'check-1', text: 'Wrote down this month\u2019s income', done: true },
  { id: 'check-2', text: 'Listed every fixed bill and its due date', done: true },
  { id: 'check-3', text: 'Set the food budget before shopping', done: false },
  { id: 'check-4', text: 'Moved savings on payday', done: false },
  { id: 'check-5', text: 'Checked the electricity and water bills', done: false },
  { id: 'check-6', text: 'Reviewed last month\u2019s biggest expense', done: false },
  { id: 'check-7', text: 'Talked money with the household', done: false },
  { id: 'check-8', text: 'Kept a copy of the budget (note or photo)', done: false },
];

export function defaultState() {
  return {
    income: DEFAULT_INCOME.map((line) => ({ ...line })),
    plan: DEFAULT_PLAN.map((line) => ({ ...line })),
    extraCategories: [],
    expenses: DEFAULT_EXPENSES.map((expense) => ({ ...expense })),
    goals: DEFAULT_GOALS.map((goal) => ({ ...goal })),
    months: DEFAULT_MONTHS.map((month) => ({ ...month })),
    checklist: CHECKLIST.map((item) => ({ ...item })),
  };
}
