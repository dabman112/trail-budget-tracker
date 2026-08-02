/* ===== State ===== */
let transactions = [];
let currentUserId = null;
let activeRange = "monthly";
let activeType = "income";

const CHECKLIST_ITEMS = [
  "Log today's spending",
  "Check wallet balance",
  "Review one category",
  "Put something into investment",
  "No impulse purchases today"
];

const CATEGORY_COLORS = {
  food: "#B4432F",
  transport: "#B8862E",
  subscriptions: "#2A3C5E",
  rent: "#6B6558",
  health: "#2F6D5B",
  other: "#8C8365"
};

/* ===== Count-up animation for summary/balance numbers ===== */
const animationRunIds = new WeakMap();
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function animateValue(el, target, duration = 700) {
  if (!el) return;
  if (prefersReducedMotion) {
    el.textContent = target.toLocaleString();
    return;
  }

  const runId = Symbol();
  animationRunIds.set(el, runId);
  const start = performance.now();

  function tick(now) {
    if (animationRunIds.get(el) !== runId) return; // a newer animation took over
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.round(target * eased).toLocaleString();
    if (progress < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

/* ===== Storage helpers (Supabase) ===== */
async function loadTransactionsFromDb() {
  const { data, error } = await supabaseClient
    .from("transactions")
    .select("*")
    .eq("user_id", currentUserId)
    .order("date", { ascending: false });

  if (error) {
    console.error("Failed to load transactions:", error.message);
    transactions = [];
    return;
  }

  // Map Supabase rows (amount as string/numeric) into the shape the rest of the app expects
  transactions = data.map(row => ({
    id: row.id,
    amount: Number(row.amount),
    type: row.type,
    category: row.category,
    date: row.date
  }));
}

async function addTransactionToDb(entry) {
  const { data, error } = await supabaseClient
    .from("transactions")
    .insert({
      user_id: currentUserId,
      amount: entry.amount,
      type: entry.type,
      category: entry.category,
      date: entry.date
    })
    .select()
    .single();

  if (error) {
    console.error("Failed to save entry:", error.message);
    return null;
  }
  return { id: data.id, amount: Number(data.amount), type: data.type, category: data.category, date: data.date };
}

async function deleteTransactionFromDb(id) {
  const { error } = await supabaseClient.from("transactions").delete().eq("id", id);
  if (error) console.error("Failed to delete entry:", error.message);
}

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

function getChecklistState(dateKey) {
  const raw = localStorage.getItem("checklist-" + dateKey);
  return raw ? JSON.parse(raw) : CHECKLIST_ITEMS.map(() => false);
}

function saveChecklistState(dateKey, state) {
  localStorage.setItem("checklist-" + dateKey, JSON.stringify(state));
}

/* ===== Date range filtering ===== */
function isInRange(dateStr, range) {
  const d = new Date(dateStr + "T00:00:00");
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  if (range === "daily") {
    return d.getTime() === startOfToday.getTime();
  }
  if (range === "weekly") {
    const weekAgo = new Date(startOfToday);
    weekAgo.setDate(weekAgo.getDate() - 6);
    return d >= weekAgo && d <= startOfToday;
  }
  if (range === "monthly") {
    return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
  }
  if (range === "yearly") {
    return d.getFullYear() === now.getFullYear();
  }
  return true;
}

function filteredTransactions() {
  return transactions.filter(t => isInRange(t.date, activeRange));
}

/* ===== Rendering: summary cards + wallet balance ===== */
function renderSummary() {
  const list = filteredTransactions();
  const sum = type => list.filter(t => t.type === type).reduce((a, t) => a + t.amount, 0);

  const income = sum("income");
  const outcome = sum("outcome");
  const investment = sum("investment");

  // Wallet balance always reflects all-time totals, not just the filtered range
  const allIncome = transactions.filter(t => t.type === "income").reduce((a, t) => a + t.amount, 0);
  const allOutcome = transactions.filter(t => t.type === "outcome").reduce((a, t) => a + t.amount, 0);
  const allInvestment = transactions.filter(t => t.type === "investment").reduce((a, t) => a + t.amount, 0);
  const balance = allIncome - allOutcome - allInvestment;

  animateValue(document.getElementById("totalIncome"), income);
  animateValue(document.getElementById("totalOutcome"), outcome);
  animateValue(document.getElementById("totalInvestment"), investment);
  animateValue(document.getElementById("walletBalance"), balance);

  renderRecommendation(income, outcome);
}

function renderRecommendation(income, outcome) {
  const banner = document.getElementById("recommendation");
  const text = document.getElementById("recommendationText");

  if (income === 0 && outcome === 0) {
    banner.hidden = true;
    return;
  }

  if (income > 0 && outcome > income * 0.8) {
    text.textContent = "Outcome has crossed 80% of income for this range — worth trimming a category before it eats the rest.";
    banner.hidden = false;
  } else if (income > 0 && outcome < income * 0.4) {
    text.textContent = "Outcome is well under control this range. A good moment to move some of the difference into investment.";
    banner.hidden = false;
  } else {
    banner.hidden = true;
  }
}

/* ===== Rendering: transaction log ===== */
function renderLog() {
  const listEl = document.getElementById("logList");
  const list = filteredTransactions().slice().sort((a, b) => new Date(b.date) - new Date(a.date));

  listEl.innerHTML = "";

  if (list.length === 0) {
    const empty = document.createElement("li");
    empty.className = "log-empty";
    empty.textContent = "Nothing logged for this range yet. Add your first entry above.";
    listEl.appendChild(empty);
    return;
  }

  list.forEach(t => {
    const li = document.createElement("li");
    li.innerHTML = `
      <span class="log-date">${t.date}</span>
      <span class="log-category">${t.type === "income" ? "income" : t.category}</span>
      <span class="log-amount ${t.type}">${t.type === "income" ? "+" : "-"}₦${t.amount.toLocaleString()}</span>
      <button class="log-delete" data-id="${t.id}" aria-label="Delete entry">&times;</button>
    `;
    listEl.appendChild(li);
  });

  listEl.querySelectorAll(".log-delete").forEach(btn => {
    btn.addEventListener("click", async () => {
      const id = btn.dataset.id;
      transactions = transactions.filter(t => String(t.id) !== id);
      renderAll(); // optimistic UI update
      await deleteTransactionFromDb(id);
    });
  });
}

/* ===== Charts ===== */
let cashFlowChartInstance = null;
let categoryChartInstance = null;

function renderCharts() {
  const list = filteredTransactions();

  // Cash flow: group by date
  const byDate = {};
  list.forEach(t => {
    byDate[t.date] = byDate[t.date] || { income: 0, outcome: 0 };
    if (t.type === "income") byDate[t.date].income += t.amount;
    if (t.type === "outcome") byDate[t.date].outcome += t.amount;
  });
  const dates = Object.keys(byDate).sort();
  const incomeSeries = dates.map(d => byDate[d].income);
  const outcomeSeries = dates.map(d => byDate[d].outcome);

  const cashFlowCtx = document.getElementById("cashFlowChart");
  if (cashFlowChartInstance) cashFlowChartInstance.destroy();
  cashFlowChartInstance = new Chart(cashFlowCtx, {
    type: "line",
    data: {
      labels: dates.length ? dates : ["No data"],
      datasets: [
        {
          label: "Income",
          data: dates.length ? incomeSeries : [0],
          borderColor: "#2F6D5B",
          backgroundColor: "rgba(47,109,91,0.12)",
          fill: true,
          tension: 0.3
        },
        {
          label: "Outcome",
          data: dates.length ? outcomeSeries : [0],
          borderColor: "#B4432F",
          backgroundColor: "rgba(180,67,47,0.12)",
          fill: true,
          tension: 0.3
        }
      ]
    },
    options: {
      responsive: true,
      plugins: { legend: { labels: { font: { family: "IBM Plex Mono", size: 11 } } } },
      scales: {
        x: { ticks: { font: { family: "IBM Plex Mono", size: 10 } } },
        y: { ticks: { font: { family: "IBM Plex Mono", size: 10 } } }
      }
    }
  });

  // Category breakdown: outcome only
  const byCategory = {};
  list.filter(t => t.type === "outcome").forEach(t => {
    byCategory[t.category] = (byCategory[t.category] || 0) + t.amount;
  });
  const categories = Object.keys(byCategory);

  const categoryCtx = document.getElementById("categoryChart");
  if (categoryChartInstance) categoryChartInstance.destroy();
  categoryChartInstance = new Chart(categoryCtx, {
    type: "doughnut",
    data: {
      labels: categories.length ? categories : ["No outcome yet"],
      datasets: [{
        data: categories.length ? categories.map(c => byCategory[c]) : [1],
        backgroundColor: categories.length
          ? categories.map(c => CATEGORY_COLORS[c] || "#8C8365")
          : ["#D8D3C4"]
      }]
    },
    options: {
      responsive: true,
      plugins: { legend: { position: "bottom", labels: { font: { family: "IBM Plex Mono", size: 11 } } } }
    }
  });
}

/* ===== Checklist + streak ===== */
function renderChecklist() {
  const dateKey = todayKey();
  const state = getChecklistState(dateKey);
  const listEl = document.getElementById("checklist");
  listEl.innerHTML = "";

  CHECKLIST_ITEMS.forEach((label, i) => {
    const li = document.createElement("li");
    if (state[i]) li.classList.add("is-done");
    li.innerHTML = `
      <input type="checkbox" id="check-${i}" ${state[i] ? "checked" : ""}>
      <label for="check-${i}">${label}</label>
    `;
    li.querySelector("input").addEventListener("change", (e) => {
      state[i] = e.target.checked;
      saveChecklistState(dateKey, state);
      renderChecklist();
      renderStreak();
    });
    listEl.appendChild(li);
  });

  const done = state.filter(Boolean).length;
  document.getElementById("checklistProgress").textContent = `${done} / ${CHECKLIST_ITEMS.length}`;
}

function renderStreak() {
  let streak = 0;
  const cursor = new Date();
  // Count backwards from today; today counts only if fully complete
  for (let i = 0; i < 365; i++) {
    const key = cursor.toISOString().slice(0, 10);
    const state = getChecklistState(key);
    const complete = state.length > 0 && state.every(Boolean);
    if (complete) {
      streak++;
      cursor.setDate(cursor.getDate() - 1);
    } else {
      break;
    }
  }
  document.getElementById("streakCount").textContent = streak;
}

/* ===== Master render ===== */
function renderAll() {
  renderSummary();
  renderLog();
  renderCharts();
  renderChecklist();
  renderStreak();
}

/* ===== Range tabs ===== */
document.querySelectorAll(".range-tab").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".range-tab").forEach(b => b.classList.remove("is-active"));
    btn.classList.add("is-active");
    activeRange = btn.dataset.range;
    renderAll();
  });
});

/* ===== Modal open/close ===== */
const modalOverlay = document.getElementById("modalOverlay");
const form = document.getElementById("transactionForm");

function openModal() {
  document.getElementById("entryDate").value = todayKey();
  modalOverlay.hidden = false;
  // Push a history entry so the back button/gesture closes the modal
  // instead of navigating away from the page.
  history.pushState({ modalOpen: true }, "");
}
function closeModal() {
  const wasOpenViaHistory = history.state && history.state.modalOpen;
  modalOverlay.hidden = true;
  form.reset();
  document.getElementById("formError").hidden = true;
  if (wasOpenViaHistory) {
    history.back();
  }
}

// If the user presses back/gesture while the modal is open, just close it.
window.addEventListener("popstate", () => {
  if (!modalOverlay.hidden) {
    modalOverlay.hidden = true;
    form.reset();
    document.getElementById("formError").hidden = true;
  }
});

document.getElementById("openModalBtn").addEventListener("click", openModal);
document.getElementById("closeModalBtn").addEventListener("click", closeModal);
modalOverlay.addEventListener("click", (e) => {
  if (e.target === modalOverlay) closeModal();
});

/* ===== Type toggle ===== */
document.querySelectorAll(".type-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".type-btn").forEach(b => b.classList.remove("is-active"));
    btn.classList.add("is-active");
    activeType = btn.dataset.type;
    document.getElementById("entryType").value = activeType;
    document.getElementById("categoryField").style.display = activeType === "outcome" ? "flex" : "none";
  });
});
// Category only meaningful for outcome; hide it by default state check
document.getElementById("categoryField").style.display = "none";

/* ===== Form submit ===== */
form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const amount = Number(document.getElementById("entryAmount").value);
  const date = document.getElementById("entryDate").value;
  const category = document.getElementById("entryCategory").value;
  const type = document.getElementById("entryType").value;

  if (!amount || amount <= 0 || !date) {
    document.getElementById("formError").hidden = false;
    return;
  }

  const submitBtn = form.querySelector(".btn-submit, button[type=submit]");
  if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = "Saving…"; }

  const saved = await addTransactionToDb({
    amount,
    type,
    category: type === "outcome" ? category : type,
    date
  });

  if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = "Save entry"; }

  if (saved) {
    transactions.push(saved);
  }
  closeModal();
  renderAll();
});

/* ===== Init ===== */
async function init() {
  const { data: { session } } = await supabaseClient.auth.getSession();
  if (!session) return; // authGuard.js already handles the redirect
  currentUserId = session.user.id;
  await loadTransactionsFromDb();
  renderAll();
}
init();

/* ===== Scroll reveal for dashboard sections ===== */
if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  document.querySelectorAll(".reveal").forEach(el => revealObserver.observe(el));
} else {
  // Fallback for older browsers: just show everything
  document.querySelectorAll(".reveal").forEach(el => el.classList.add("is-visible"));
}
