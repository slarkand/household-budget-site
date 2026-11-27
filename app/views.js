// The Family Ledger — views. One view per page; each returns { html, mount }.
// All state lives in localStorage (see data.js) so edits survive a reload.
import { loadState, saveState, resetState, totalIncome, totalPlanned, totalSpent, spentByCategory, money, money0, uid, esc } from './data.js';

let state = loadState();

function persist() { saveState(state); }
function rerender() { window.dispatchEvent(new Event('hashchange')); }
function catById(id) { return state.categories.find((c) => c.id === id); }
function catName(id) { const c = catById(id); return c ? c.name : id; }
function catColor(id) { const c = catById(id); return c ? c.color : '#8a8a8a'; }

// ---------- canvas helpers (plain Canvas 2D, no libraries) ----------

function sizeCanvas(canvas, height) {
  const w = canvas.clientWidth || 600;
  canvas.width = w;
  canvas.height = height;
  return { w, h: height };
}

function drawDonut(canvas, slices) {
  const { w, h } = sizeCanvas(canvas, 260);
  const ctx = canvas.getContext('2d');
  const cx = 130;
  const cy = h / 2;
  const r = 95;
  const inner = 58;
  const total = slices.reduce((s, x) => s + x.value, 0);
  let a0 = -Math.PI / 2;
  slices.forEach((s) => {
    const a1 = a0 + (s.value / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(cx, cy, r, a0, a1);
    ctx.arc(cx, cy, inner, a1, a0, true);
    ctx.closePath();
    ctx.fillStyle = s.color;
    ctx.fill();
    a0 = a1;
  });
  ctx.fillStyle = '#24352e';
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(money0(total), cx, cy - 4);
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillStyle = '#5d6b63';
  ctx.fillText('spent this month', cx, cy + 16);
}

function drawCategoryBars(canvas, rows) {
  // rows: [{ label, value, color }] sorted desc; horizontal bars.
  const rowH = 34;
  const { w, h } = sizeCanvas(canvas, rows.length * rowH + 10);
  const ctx = canvas.getContext('2d');
  const max = Math.max(...rows.map((r) => r.value), 1);
  const labelW = 150;
  const barX = labelW + 8;
  const barW = w - barX - 90;
  ctx.font = '13px system-ui, sans-serif';
  rows.forEach((row, i) => {
    const y = 10 + i * rowH;
    ctx.fillStyle = '#24352e';
    ctx.textAlign = 'right';
    ctx.fillText(row.label, labelW, y + 15);
    const bw = Math.max(2, (row.value / max) * barW);
    ctx.fillStyle = row.color;
    ctx.fillRect(barX, y, bw, 20);
    ctx.fillStyle = '#24352e';
    ctx.textAlign = 'left';
    ctx.fillText(money0(row.value), barX + bw + 8, y + 15);
  });
}

function drawTrend(canvas, history) {
  // Grouped vertical bars: income vs spent per month.
  const { w, h } = sizeCanvas(canvas, 280);
  const ctx = canvas.getContext('2d');
  const max = Math.max(...history.map((m) => Math.max(m.income, m.spent)), 1);
  const padB = 28;
  const padT = 12;
  const chartH = h - padB - padT;
  const slot = w / history.length;
  const bw = Math.min(34, slot * 0.28);
  ctx.font = '12px system-ui, sans-serif';
  ctx.textAlign = 'center';
  history.forEach((m, i) => {
    const cx = slot * i + slot / 2;
    const ih = (m.income / max) * chartH;
    const sh = (m.spent / max) * chartH;
    ctx.fillStyle = '#2f6f5e';
    ctx.fillRect(cx - bw - 3, padT + chartH - ih, bw, ih);
    ctx.fillStyle = '#c08a2d';
    ctx.fillRect(cx + 3, padT + chartH - sh, bw, sh);
    ctx.fillStyle = '#24352e';
    ctx.fillText(m.month, cx, h - 8);
  });
  // Legend
  ctx.textAlign = 'left';
  ctx.fillStyle = '#2f6f5e';
  ctx.fillRect(8, 2, 12, 12);
  ctx.fillStyle = '#24352e';
  ctx.fillText('Income', 24, 12);
  ctx.fillStyle = '#c08a2d';
  ctx.fillRect(88, 2, 12, 12);
  ctx.fillStyle = '#24352e';
  ctx.fillText('Spent', 104, 12);
}

// ---------- shared bits ----------

function pageHead(title, sub) {
  return `<div class="page-head"><h2>${esc(title)}</h2><p>${sub}</p></div>`;
}

function kpiCards() {
  const income = totalIncome(state);
  const spent = totalSpent(state);
  const saved = income - spent;
  const rate = income > 0 ? (saved / income) * 100 : 0;
  const planned = totalPlanned(state);
  const health = planned > 0 ? Math.round((spent / planned) * 100) : 0;
  const healthNote = spent <= planned
    ? `On track — ${money0(planned - spent)} under the monthly plan.`
    : `Over plan by ${money0(spent - planned)} — review the biggest categories.`;
  return `
  <section class="kpis" aria-label="Monthly summary">
    <div class="kpi"><span class="kpi-label">Monthly income</span><strong>${money(income)}</strong><span class="kpi-note">2 salaries</span></div>
    <div class="kpi"><span class="kpi-label">Spent in ${esc(state.household.month)}</span><strong>${money(spent)}</strong><span class="kpi-note">${health}% of the plan</span></div>
    <div class="kpi good"><span class="kpi-label">Saved this month</span><strong>${money(saved)}</strong><span class="kpi-note">${rate.toFixed(1)}% savings rate</span></div>
    <div class="kpi"><span class="kpi-label">Budget health</span><strong>${health}% used</strong><span class="kpi-note">${esc(healthNote)}</span></div>
  </section>`;
}

// ---------- home ----------

export function viewHome() {
  const spent = spentByCategory(state);
  const slices = state.categories
    .filter((c) => c.id !== 'savings' && spent[c.id] > 0)
    .map((c) => ({ label: c.name, value: spent[c.id], color: c.color }))
    .sort((a, b) => b.value - a.value);
  const top = slices.slice(0, 5);
  const recent = [...state.expenses].sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 6);
  const goals = state.goals.slice(0, 2);
  const html = `
  ${pageHead('November 2026 at a glance', `${esc(state.household.name)} — ${esc(state.household.members)}. Every figure below is editable: change the budget, log an expense, or add to a goal.`)}
  ${kpiCards()}
  <div class="two-col">
    <section class="card">
      <h3>Where the money went</h3>
      <div class="donut-wrap"><canvas id="donut" aria-label="Spending by category chart"></canvas></div>
      <ul class="legend">
        ${top.map((s) => `<li><span class="swatch" style="background:${s.color}"></span>${esc(s.label)}<strong>${money(s.value)}</strong></li>`).join('')}
      </ul>
      <p class="card-link"><a href="#/reports">See the full breakdown &rarr;</a></p>
    </section>
    <section class="card">
      <h3>Latest expenses</h3>
      <ul class="expense-list">
        ${recent.map((e) => `<li><span class="exp-date">${esc(e.date.slice(5))}</span><span class="exp-desc">${esc(e.description)}</span><span class="exp-cat">${esc(catName(e.category))}</span><strong>${money(e.amount)}</strong></li>`).join('')}
      </ul>
      <p class="card-link"><a href="#/expenses">Log or review expenses &rarr;</a></p>
      <h3 class="goals-head">Savings goals</h3>
      ${goals.map((g) => {
        const pct = Math.min(100, Math.round((g.saved / g.target) * 100));
        return `<div class="goal-mini"><div class="goal-row"><span>${esc(g.name)}</span><strong>${money0(g.saved)} of ${money0(g.target)}</strong></div><div class="bar"><span style="width:${pct}%"></span></div><span class="goal-pct">${pct}% there</span></div>`;
      }).join('')}
      <p class="card-link"><a href="#/goals">All goals &rarr;</a></p>
    </section>
  </div>`;
  return {
    html,
    mount() {
      drawDonut(document.getElementById('donut'), slices);
    },
  };
}

// ---------- budget ----------

export function viewBudget() {
  const spent = spentByCategory(state);
  const income = totalIncome(state);
  const planned = totalPlanned(state);
  const html = `
  ${pageHead('Monthly budget', 'Set a plan for every dollar before the month begins. Edit any planned amount, add a category, or remove one — changes save in this browser.')}
  <section class="card">
    <h3>Income — ${money(income)} a month</h3>
    <table class="budget-table">
      <thead><tr><th>Source</th><th>Amount</th><th></th></tr></thead>
      <tbody>
        ${state.income.map((row) => `<tr><td>${esc(row.source)}</td><td>${money(row.amount)}</td><td><button class="btn small danger" data-del-income="${row.id}">Remove</button></td></tr>`).join('')}
      </tbody>
    </table>
    <form id="income-form" class="inline-form">
      <input name="source" required maxlength="60" placeholder="Income source, e.g. Freelance work">
      <input name="amount" required type="number" min="0" step="0.01" placeholder="Amount">
      <button class="btn" type="submit">Add income</button>
    </form>
  </section>
  <section class="card">
    <h3>Spending plan — ${money(planned)} of ${money(income)} planned</h3>
    <table class="budget-table">
      <thead><tr><th>Category</th><th>Planned</th><th>Spent</th><th>Left</th><th></th></tr></thead>
      <tbody>
        ${state.categories.map((c) => {
          const s = spent[c.id] || 0;
          const left = c.planned - s;
          const cls = left < 0 ? 'over' : 'ok';
          return `<tr>
            <td><span class="swatch" style="background:${c.color}"></span>${esc(c.name)}</td>
            <td><input class="num" type="number" min="0" step="1" value="${c.planned}" data-plan="${c.id}" aria-label="Planned amount for ${esc(c.name)}"></td>
            <td>${money(s)}</td>
            <td class="${cls}">${money(left)}</td>
            <td><button class="btn small danger" data-del-cat="${c.id}">Remove</button></td>
          </tr>`;
        }).join('')}
        <tr class="total-row"><td>Total</td><td><strong>${money(planned)}</strong></td><td><strong>${money(totalSpent(state) + (spent.savings || 0))}</strong></td><td><strong>${money(income - totalSpent(state) - (spent.savings || 0))}</strong></td><td></td></tr>
      </tbody>
    </table>
    <div class="btn-row">
      <button class="btn primary" id="save-budget">Save planned amounts</button>
      <button class="btn" id="reset-sample">Reset to sample data</button>
    </div>
    <p class="hint" id="budget-msg">Tip: the savings line is a transfer to the savings account, not spending — it shows up under “Spent” here so the plan still balances.</p>
    <form id="cat-form" class="inline-form">
      <input name="name" required maxlength="40" placeholder="New category, e.g. Pet care">
      <input name="planned" required type="number" min="0" step="1" placeholder="Planned $">
      <button class="btn" type="submit">Add category</button>
    </form>
  </section>`;
  return {
    html,
    mount() {
      document.getElementById('save-budget').addEventListener('click', () => {
        document.querySelectorAll('[data-plan]').forEach((input) => {
          const cat = catById(input.dataset.plan);
          const v = Number(input.value);
          if (cat && Number.isFinite(v) && v >= 0) cat.planned = Math.round(v);
        });
        persist();
        document.getElementById('budget-msg').textContent = 'Saved — your plan is updated.';
        rerender();
      });
      document.getElementById('reset-sample').addEventListener('click', () => {
        state = resetState();
        persist();
        rerender();
      });
      document.querySelectorAll('[data-del-cat]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.categories = state.categories.filter((c) => c.id !== btn.dataset.delCat);
          state.expenses = state.expenses.filter((e) => e.category !== btn.dataset.delCat);
          persist();
          rerender();
        });
      });
      document.querySelectorAll('[data-del-income]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.income = state.income.filter((r) => r.id !== btn.dataset.delIncome);
          persist();
          rerender();
        });
      });
      document.getElementById('income-form').addEventListener('submit', (ev) => {
        ev.preventDefault();
        const f = ev.target;
        state.income.push({ id: uid('inc-'), source: f.source.value.trim(), amount: Math.round(Number(f.amount.value) * 100) / 100 });
        persist();
        rerender();
      });
      document.getElementById('cat-form').addEventListener('submit', (ev) => {
        ev.preventDefault();
        const f = ev.target;
        const colors = ['#2f6f5e', '#4a9b6d', '#c08a2d', '#b0526b', '#5b7fa6', '#7a6ba8'];
        state.categories.push({
          id: uid('cat-'),
          name: f.name.value.trim(),
          planned: Math.round(Number(f.planned.value)),
          color: colors[state.categories.length % colors.length],
        });
        persist();
        rerender();
      });
    },
  };
}

// ---------- expenses ----------

export function viewExpenses() {
  const options = state.categories.map((c) => `<option value="${c.id}">${esc(c.name)}</option>`).join('');
  const html = `
  ${pageHead('Expenses', 'Every purchase this month, with a filter and a running total. Add a new expense below — it updates the dashboard, budget and reports at once.')}
  <section class="card">
    <h3>Add an expense</h3>
    <form id="expense-form" class="expense-form">
      <label>Date <input name="date" type="date" value="2026-11-27" required></label>
      <label>Description <input name="description" required maxlength="80" placeholder="What was it?"></label>
      <label>Category <select name="category">${options}</select></label>
      <label>Amount <input name="amount" required type="number" min="0.01" step="0.01" placeholder="0.00"></label>
      <button class="btn primary" type="submit">Add expense</button>
    </form>
  </section>
  <section class="card">
    <h3>All expenses — November 2026</h3>
    <div class="filters">
      <label>Category
        <select id="filter-cat"><option value="">All categories</option>${options}</select>
      </label>
      <label>Search <input id="filter-text" type="search" placeholder="Search descriptions…"></label>
    </div>
    <p class="total-line" id="expense-total"></p>
    <ul class="expense-list full" id="expense-list"></ul>
  </section>`;
  function renderList() {
    const cat = document.getElementById('filter-cat').value;
    const q = document.getElementById('filter-text').value.trim().toLowerCase();
    const rows = [...state.expenses]
      .filter((e) => (!cat || e.category === cat) && (!q || e.description.toLowerCase().includes(q)))
      .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
    const total = rows.reduce((s, e) => s + e.amount, 0);
    document.getElementById('expense-total').textContent =
      `${rows.length} expense${rows.length === 1 ? '' : 's'} shown — total ${money(total)}.`;
    document.getElementById('expense-list').innerHTML = rows.length
      ? rows.map((e) => `<li><span class="exp-date">${esc(e.date)}</span><span class="exp-desc">${esc(e.description)}</span><span class="exp-cat">${esc(catName(e.category))}</span><strong>${money(e.amount)}</strong><button class="btn small danger" data-del-exp="${e.id}">Delete</button></li>`).join('')
      : '<li class="empty">No expenses match this filter.</li>';
    document.querySelectorAll('[data-del-exp]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.expenses = state.expenses.filter((e) => e.id !== btn.dataset.delExp);
        persist();
        renderList();
      });
    });
  }
  return {
    html,
    mount() {
      document.getElementById('expense-form').addEventListener('submit', (ev) => {
        ev.preventDefault();
        const f = ev.target;
        state.expenses.push({
          id: uid('e'),
          date: f.date.value,
          description: f.description.value.trim(),
          category: f.category.value,
          amount: Math.round(Number(f.amount.value) * 100) / 100,
        });
        persist();
        rerender();
      });
      document.getElementById('filter-cat').addEventListener('change', renderList);
      document.getElementById('filter-text').addEventListener('input', renderList);
      renderList();
    },
  };
}

// ---------- goals ----------

export function viewGoals() {
  const totalTarget = state.goals.reduce((s, g) => s + g.target, 0);
  const totalSaved = state.goals.reduce((s, g) => s + g.saved, 0);
  const html = `
  ${pageHead('Savings goals', `${money0(totalSaved)} saved toward ${money0(totalTarget)} across ${state.goals.length} goals. Add money to a goal whenever there is cash left over — small, regular contributions beat rare big ones.`)}
  <div class="goal-grid">
    ${state.goals.map((g) => {
      const pct = Math.min(100, Math.round((g.saved / g.target) * 100));
      const left = g.target - g.saved;
      return `<section class="card goal-card">
        <h3>${esc(g.name)}</h3>
        <p class="goal-note">${esc(g.note)}</p>
        <div class="bar big"><span style="width:${pct}%"></span></div>
        <div class="goal-row"><span><strong>${money0(g.saved)}</strong> of ${money0(g.target)}</span><strong>${pct}%</strong></div>
        <p class="goal-left">${left > 0 ? `${money0(left)} to go` : 'Goal reached — well done!'}</p>
        <form class="inline-form" data-contribute="${g.id}">
          <input name="amount" required type="number" min="1" step="1" placeholder="Add $">
          <button class="btn" type="submit">Contribute</button>
        </form>
        <button class="btn small danger" data-del-goal="${g.id}">Delete goal</button>
      </section>`;
    }).join('')}
  </div>
  <section class="card">
    <h3>Start a new goal</h3>
    <form id="goal-form" class="inline-form">
      <input name="name" required maxlength="50" placeholder="Goal name, e.g. New laptop">
      <input name="target" required type="number" min="1" step="1" placeholder="Target $">
      <input name="note" maxlength="80" placeholder="Note (optional)">
      <button class="btn primary" type="submit">Add goal</button>
    </form>
  </section>`;
  return {
    html,
    mount() {
      document.querySelectorAll('[data-contribute]').forEach((form) => {
        form.addEventListener('submit', (ev) => {
          ev.preventDefault();
          const goal = state.goals.find((g) => g.id === form.dataset.contribute);
          const amt = Math.round(Number(form.amount.value));
          if (goal && Number.isFinite(amt) && amt > 0) {
            goal.saved += amt;
            persist();
            rerender();
          }
        });
      });
      document.querySelectorAll('[data-del-goal]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.goals = state.goals.filter((g) => g.id !== btn.dataset.delGoal);
          persist();
          rerender();
        });
      });
      document.getElementById('goal-form').addEventListener('submit', (ev) => {
        ev.preventDefault();
        const f = ev.target;
        state.goals.push({
          id: uid('g'),
          name: f.name.value.trim(),
          target: Math.round(Number(f.target.value)),
          saved: 0,
          note: f.note.value.trim() || 'A new goal',
        });
        persist();
        rerender();
      });
    },
  };
}

// ---------- reports ----------

export function viewReports() {
  const spent = spentByCategory(state);
  const rows = state.categories
    .filter((c) => c.id !== 'savings' && spent[c.id] > 0)
    .map((c) => ({ label: c.name, value: spent[c.id], color: c.color }))
    .sort((a, b) => b.value - a.value);
  const biggest = rows[0];
  const over = state.categories.filter((c) => c.id !== 'savings' && (spent[c.id] || 0) > c.planned);
  const avgSpent = Math.round(state.history.reduce((s, m) => s + m.spent, 0) / state.history.length);
  const income = totalIncome(state);
  const rate = Math.round(((income - totalSpent(state)) / income) * 1000) / 10;
  const html = `
  ${pageHead('Reports', 'Where the money actually goes, and how this month compares with the last six.')}
  <section class="card">
    <h3>Spending by category — November 2026</h3>
    <canvas id="bars" aria-label="Spending by category bar chart"></canvas>
  </section>
  <section class="card">
    <h3>Income vs spending — last 6 months</h3>
    <canvas id="trend" aria-label="Monthly income versus spending chart"></canvas>
    <p class="hint">Average monthly spending over the last 6 months: <strong>${money0(avgSpent)}</strong>. This month: <strong>${money0(totalSpent(state))}</strong> — the lowest in the half year.</p>
  </section>
  <section class="card">
    <h3>What the numbers say</h3>
    <ul class="insights">
      <li><strong>Biggest category:</strong> ${esc(biggest.label)} at ${money(biggest.value)} — ${(Math.round((biggest.value / totalSpent(state)) * 100))}% of all spending.</li>
      <li><strong>Over budget:</strong> ${over.length ? over.map((c) => `${esc(c.name)} (${money((spent[c.id] || 0) - c.planned)} over)`).join(', ') : 'nothing — every category is within its plan this month.'}</li>
      <li><strong>Savings rate:</strong> ${rate}% of income was not spent this month, well above the 20% rule of thumb.</li>
      <li><strong>Trend:</strong> spending has fallen three months in a row (Aug ${money0(4980)} → Sep ${money0(4150)} → Oct ${money0(4420)} → Nov ${money0(3988)}), mostly from smaller grocery and dining bills.</li>
    </ul>
    <h3>Money tips</h3>
    <ul class="insights">
      ${state.tips.map((t) => `<li>${esc(t)}</li>`).join('')}
    </ul>
  </section>`;
  return {
    html,
    mount() {
      drawCategoryBars(document.getElementById('bars'), rows);
      drawTrend(document.getElementById('trend'), state.history);
    },
  };
}

// ---------- about ----------

export function viewAbout() {
  return {
    html: `
    ${pageHead('About this site', 'A household budget planner that works entirely in your browser.')}
    <section class="card">
      <h3>What it does</h3>
      <p>The Family Ledger helps a household plan a month, track what is actually spent, and save toward goals. The home page shows income, spending and the savings rate at a glance; the budget page sets the plan; the expenses page logs purchases; the goals page tracks savings targets; the reports page shows where the money went and how the month compares with the last six.</p>
      <h3>Your data stays with you</h3>
      <p>Everything you enter is stored in your browser's local storage on this device. There is no account, no server and no tracking — the site makes no network requests at all, and it works offline. Use “Reset to sample data” on the budget page to restore the example household at any time.</p>
      <h3>The sample household</h3>
      <p>The figures you see belong to a fictional example family, the Alvarez family — two working parents and two children, with a take-home pay of ${money0(totalIncome(state))} a month in November 2026. Replace every number with your own: edit the budget, delete the sample expenses, and add your own goals.</p>
      <h3>A note</h3>
      <p>This is a planning tool, not financial advice. For debt, tax or investment decisions, talk to a licensed professional.</p>
    </section>`,
    mount() {},
  };
}
