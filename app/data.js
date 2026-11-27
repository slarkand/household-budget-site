// The Family Ledger — data layer.
// A sample household (the Alvarez family: two adults, two kids) whose budget the
// visitor can edit. Everything is stored in the browser only (localStorage);
// the sample below is restored whenever the stored data is cleared. No data
// ever leaves the device and nothing is fetched from the internet.
export const SAMPLE = {
  household: {
    name: 'The Alvarez Family',
    members: 'Maya & Jordan, with Sofia (9) and Leo (6)',
    month: 'November 2026',
    currency: 'USD',
  },
  income: [
    { id: 'inc-maya', source: 'Maya — salary (teacher)', amount: 3800 },
    { id: 'inc-jordan', source: 'Jordan — salary (electrician)', amount: 2600 },
  ],
  categories: [
    { id: 'housing', name: 'Housing & Rent', planned: 1850, color: '#2f6f5e' },
    { id: 'groceries', name: 'Groceries', planned: 720, color: '#4a9b6d' },
    { id: 'transport', name: 'Transport', planned: 420, color: '#7a9e3f' },
    { id: 'utilities', name: 'Utilities', planned: 310, color: '#c08a2d' },
    { id: 'dining', name: 'Dining Out', planned: 260, color: '#c96a3b' },
    { id: 'entertainment', name: 'Entertainment', planned: 180, color: '#b0526b' },
    { id: 'health', name: 'Health & Fitness', planned: 240, color: '#5b7fa6' },
    { id: 'clothing', name: 'Clothing', planned: 150, color: '#7a6ba8' },
    { id: 'subscriptions', name: 'Subscriptions', planned: 85, color: '#4d8a8a' },
    { id: 'personal', name: 'Personal', planned: 200, color: '#8a6d4d' },
    { id: 'kids', name: 'Kids & Education', planned: 350, color: '#3f7a6e' },
    { id: 'savings', name: 'Savings', planned: 1200, color: '#2f5e8a' },
    { id: 'misc', name: 'Miscellaneous', planned: 150, color: '#8a8a8a' },
  ],
  // November 2026 spending, one row per purchase.
  expenses: [
    { id: 'e01', date: '2026-11-01', description: 'Monthly rent', category: 'housing', amount: 1850.0 },
    { id: 'e02', date: '2026-11-02', description: 'Weekly groceries — GreenMart', category: 'groceries', amount: 168.4 },
    { id: 'e03', date: '2026-11-03', description: 'Fuel — Shell', category: 'transport', amount: 52.0 },
    { id: 'e04', date: '2026-11-04', description: 'Electricity bill', category: 'utilities', amount: 132.4 },
    { id: 'e05', date: '2026-11-05', description: 'Dinner at Casa Verde', category: 'dining', amount: 64.5 },
    { id: 'e06', date: '2026-11-06', description: 'Gym membership', category: 'health', amount: 55.0 },
    { id: 'e07', date: '2026-11-07', description: 'Transfer to savings account', category: 'savings', amount: 1200.0 },
    { id: 'e08', date: '2026-11-08', description: 'Weekly groceries — GreenMart', category: 'groceries', amount: 142.9 },
    { id: 'e09', date: '2026-11-09', description: 'Movie night (family of 4)', category: 'entertainment', amount: 38.0 },
    { id: 'e10', date: '2026-11-10', description: 'Internet bill', category: 'utilities', amount: 79.99 },
    { id: 'e11', date: '2026-11-11', description: 'School supplies — Sofia', category: 'kids', amount: 68.2 },
    { id: 'e12', date: '2026-11-12', description: 'Haircut — Jordan', category: 'personal', amount: 45.0 },
    { id: 'e13', date: '2026-11-13', description: 'Fuel — Shell', category: 'transport', amount: 48.5 },
    { id: 'e14', date: '2026-11-14', description: 'Weekly groceries — FreshCo', category: 'groceries', amount: 96.35 },
    { id: 'e15', date: '2026-11-15', description: 'Piano lesson — Sofia', category: 'kids', amount: 120.0 },
    { id: 'e16', date: '2026-11-16', description: 'Lunch with friends', category: 'dining', amount: 42.75 },
    { id: 'e17', date: '2026-11-17', description: 'Pharmacy — vitamins', category: 'health', amount: 32.4 },
    { id: 'e18', date: '2026-11-18', description: 'Winter jackets — Leo', category: 'clothing', amount: 89.99 },
    { id: 'e19', date: '2026-11-19', description: 'Transit pass — November', category: 'transport', amount: 120.0 },
    { id: 'e20', date: '2026-11-20', description: 'Birthday gift — aunt', category: 'misc', amount: 42.0 },
    { id: 'e21', date: '2026-11-21', description: 'Weekly groceries — GreenMart', category: 'groceries', amount: 154.2 },
    { id: 'e22', date: '2026-11-22', description: 'Dentist check-up — Leo', category: 'health', amount: 120.0 },
    { id: 'e23', date: '2026-11-23', description: 'Streaming bundle (4 services)', category: 'subscriptions', amount: 58.96 },
    { id: 'e24', date: '2026-11-24', description: 'Dinner at Taco Loco', category: 'dining', amount: 89.2 },
    { id: 'e25', date: '2026-11-25', description: 'Parking — downtown', category: 'transport', amount: 35.0 },
    { id: 'e26', date: '2026-11-26', description: 'Books — Maya', category: 'personal', amount: 28.5 },
    { id: 'e27', date: '2026-11-27', description: 'Water bill', category: 'utilities', amount: 48.9 },
    { id: 'e28', date: '2026-11-27', description: 'Sneakers — Sofia', category: 'clothing', amount: 45.0 },
    { id: 'e29', date: '2026-11-27', description: 'Concert tickets — Jordan', category: 'entertainment', amount: 95.0 },
    { id: 'e30', date: '2026-11-27', description: 'Coffee & snacks', category: 'misc', amount: 25.0 },
  ],
  goals: [
    { id: 'g1', name: 'Emergency fund', target: 12000, saved: 8400, note: '6 months of essential costs' },
    { id: 'g2', name: 'Family vacation — Bali', target: 3500, saved: 1850, note: 'Flights + hotel, July 2027' },
    { id: 'g3', name: 'New car down payment', target: 6000, saved: 2200, note: 'Replace the 2012 sedan' },
    { id: 'g4', name: 'Home renovation — kitchen', target: 4000, saved: 950, note: 'New cabinets and counters' },
  ],
  // June–November 2026, for the trend chart (income is steady; spending varies).
  history: [
    { month: 'Jun 2026', income: 6400, spent: 4620 },
    { month: 'Jul 2026', income: 6400, spent: 4310 },
    { month: 'Aug 2026', income: 6400, spent: 4980 },
    { month: 'Sep 2026', income: 6400, spent: 4150 },
    { month: 'Oct 2026', income: 6400, spent: 4420 },
    { month: 'Nov 2026', income: 6400, spent: 3988 },
  ],
  tips: [
    'Keep housing under 30% of take-home pay — this household is at 29%.',
    'A 20% savings rate is a healthy target; this month the family saved 37.7%.',
    'Groceries are the easiest lever: a weekly meal plan cuts impulse buys.',
    'Review subscriptions every quarter — unused services add up quietly.',
  ],
};

const STORE_KEY = 'family-ledger-v1';

function clone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

export function loadState() {
  try {
    const raw = window.localStorage.getItem(STORE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.categories) && Array.isArray(parsed.expenses)) {
        return parsed;
      }
    }
  } catch (err) {
    // localStorage unavailable (e.g. file:// in some browsers): fall back to sample.
  }
  return clone(SAMPLE);
}

export function saveState(state) {
  try {
    window.localStorage.setItem(STORE_KEY, JSON.stringify(state));
  } catch (err) {
    // Storage unavailable — the page still works for the session.
  }
}

export function resetState() {
  try {
    window.localStorage.removeItem(STORE_KEY);
  } catch (err) { /* ignore */ }
  return clone(SAMPLE);
}

export function totalIncome(state) {
  return state.income.reduce((sum, row) => sum + row.amount, 0);
}

export function totalPlanned(state) {
  return state.categories.reduce((sum, cat) => sum + cat.planned, 0);
}

// Spending, excluding the Savings transfer (money moved, not spent).
export function totalSpent(state) {
  return state.expenses
    .filter((e) => e.category !== 'savings')
    .reduce((sum, e) => sum + e.amount, 0);
}

export function spentByCategory(state) {
  const map = {};
  state.categories.forEach((cat) => { map[cat.id] = 0; });
  state.expenses.forEach((e) => {
    if (map[e.category] === undefined) map[e.category] = 0;
    map[e.category] += e.amount;
  });
  return map;
}

export function money(n) {
  return '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function money0(n) {
  return '$' + Math.round(n).toLocaleString('en-US');
}

export function uid(prefix) {
  return prefix + Date.now().toString(36) + Math.floor(Math.random() * 1000).toString(36);
}

export function esc(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
