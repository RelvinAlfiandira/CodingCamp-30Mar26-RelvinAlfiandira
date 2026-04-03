// Expense Tracker — js/app.js

var STORAGE_KEY = 'expense-tracker-transactions';

// Preference storage keys
var SORT_ORDER_KEY     = 'expense-tracker-sort-order';
var SPENDING_LIMIT_KEY = 'expense-tracker-spending-limit';
var THEME_KEY          = 'expense-tracker-theme';

// In-memory state
var transactions  = [];
var sortOrder     = 'default'; // persisted
var spendingLimit = null;      // persisted, null = not set
var theme         = 'light';   // persisted

// ---------------------------------------------------------------------------
// Storage
// ---------------------------------------------------------------------------

function saveToStorage() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
}

function loadFromStorage() {
  try {
    var raw = localStorage.getItem(STORAGE_KEY);
    if (raw === null) {
      return [];
    }
    var parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      throw new Error('Stored data is not an array');
    }
    return parsed;
  } catch (e) {
    showStorageWarning('Could not load saved transactions. Starting with an empty list.');
    return [];
  }
}

function savePreferences() {
  try {
    localStorage.setItem(SORT_ORDER_KEY, sortOrder);
    if (spendingLimit === null) {
      localStorage.removeItem(SPENDING_LIMIT_KEY);
    } else {
      localStorage.setItem(SPENDING_LIMIT_KEY, String(spendingLimit));
    }
    localStorage.setItem(THEME_KEY, theme);
  } catch (e) {
    console.warn('Could not save preferences to localStorage.', e);
  }
}

function loadPreferences() {
  try {
    var validSortOrders = ['default', 'amount-asc', 'amount-desc', 'category-asc'];
    var storedSort = localStorage.getItem(SORT_ORDER_KEY);
    sortOrder = (storedSort !== null && validSortOrders.indexOf(storedSort) !== -1)
      ? storedSort
      : 'default';

    var storedLimit = localStorage.getItem(SPENDING_LIMIT_KEY);
    if (storedLimit !== null) {
      var parsed = parseFloat(storedLimit);
      spendingLimit = (!isNaN(parsed) && parsed > 0) ? parsed : null;
    } else {
      spendingLimit = null;
    }

    var storedTheme = localStorage.getItem(THEME_KEY);
    theme = (storedTheme === 'light' || storedTheme === 'dark') ? storedTheme : 'light';
  } catch (e) {
    console.warn('Could not load preferences from localStorage.', e);
    sortOrder     = 'default';
    spendingLimit = null;
    theme         = 'light';
  }
}

function showStorageWarning(message) {
  // Non-blocking warning banner appended to <body>
  var existing = document.getElementById('storage-warning-banner');
  if (existing) {
    return; // only show once
  }
  var banner = document.createElement('div');
  banner.id = 'storage-warning-banner';
  banner.setAttribute('role', 'alert');
  banner.style.cssText = [
    'position:fixed',
    'top:0',
    'left:0',
    'right:0',
    'background:#fef3c7',
    'color:#92400e',
    'padding:10px 16px',
    'font-size:14px',
    'text-align:center',
    'z-index:9999',
    'border-bottom:1px solid #fcd34d'
  ].join(';');
  banner.textContent = '\u26A0\uFE0F ' + message;
  document.body.appendChild(banner);
}

// ---------------------------------------------------------------------------
// Validation
// ---------------------------------------------------------------------------

var VALID_CATEGORIES = ['Food', 'Transport', 'Fun'];

function validateForm(name, amount, category) {
  var errors = {};

  if (!name || name.trim() === '') {
    errors.name = 'Item name is required.';
  }

  var parsedAmount = parseFloat(amount);
  if (amount === '' || amount === null || amount === undefined || isNaN(parsedAmount) || parsedAmount <= 0) {
    errors.amount = 'Amount must be a positive number.';
  }

  if (VALID_CATEGORIES.indexOf(category) === -1) {
    errors.category = 'Please select a valid category.';
  }

  return { valid: Object.keys(errors).length === 0, errors: errors };
}

// ---------------------------------------------------------------------------
// Form error display helpers
// ---------------------------------------------------------------------------

function showErrors(errors) {
  Object.keys(errors).forEach(function (key) {
    var el = document.getElementById('error-' + key);
    if (el) {
      el.textContent = errors[key];
    }
  });
}

function clearErrors() {
  var errorEls = document.querySelectorAll('.error-msg');
  errorEls.forEach(function (el) {
    el.textContent = '';
  });
}

// ---------------------------------------------------------------------------
// Add / Delete transactions
// ---------------------------------------------------------------------------

function addTransaction(name, amount, category) {
  var result = validateForm(name, amount, category);
  if (!result.valid) {
    showErrors(result.errors);
    return;
  }

  clearErrors();

  transactions.push({
    id: Date.now().toString(),
    name: name,
    amount: parseFloat(amount),
    category: category
  });

  saveToStorage();
  render();

  document.getElementById('item-name').value = '';
  document.getElementById('amount').value = '';
  document.getElementById('category').value = '';
}

function deleteTransaction(id) {
  transactions = transactions.filter(function (t) { return t.id !== id; });
  saveToStorage();
  render();
}

// ---------------------------------------------------------------------------
// Render helpers
// ---------------------------------------------------------------------------

// Module-level Chart.js instance
var chartInstance = null;

function computeBalance() {
  return transactions.reduce(function (sum, t) { return sum + t.amount; }, 0);
}

function computeChartData() {
  var totals = { Food: 0, Transport: 0, Fun: 0 };
  transactions.forEach(function (t) {
    if (totals.hasOwnProperty(t.category)) {
      totals[t.category] += t.amount;
    }
  });
  return {
    labels: ['Food', 'Transport', 'Fun'],
    datasets: [{
      data: [totals.Food, totals.Transport, totals.Fun],
      backgroundColor: ['#f97316', '#3b82f6', '#a855f7']
    }]
  };
}

function renderBalance() {
  var balance = computeBalance();
  var el = document.getElementById('balance-amount');
  if (el) {
    el.textContent = '$' + balance.toFixed(2);
  }
}

function renderList() {
  var list = document.getElementById('transaction-list');
  if (!list) return;

  // Clear existing items
  list.innerHTML = '';

  if (transactions.length === 0) {
    var empty = document.createElement('li');
    empty.className = 'empty-state';
    empty.textContent = 'No transactions yet. Add one above!';
    list.appendChild(empty);
    return;
  }

  var sorted = getSortedTransactions();
  var highlights = computeHighlights(sorted);

  sorted.forEach(function (t) {
    var li = document.createElement('li');
    if (highlights.has(t.id)) {
      li.classList.add('tx-over-limit');
    }

    var nameSpan = document.createElement('span');
    nameSpan.className = 'tx-name';
    nameSpan.textContent = t.name;

    var amountSpan = document.createElement('span');
    amountSpan.className = 'tx-amount';
    amountSpan.textContent = '$' + t.amount.toFixed(2);

    var categorySpan = document.createElement('span');
    categorySpan.className = 'tx-category category-' + t.category.toLowerCase();
    categorySpan.textContent = t.category;

    var deleteBtn = document.createElement('button');
    deleteBtn.className = 'delete-btn';
    deleteBtn.setAttribute('aria-label', 'Delete ' + t.name);
    deleteBtn.textContent = '\u00D7';
    deleteBtn.addEventListener('click', function () {
      deleteTransaction(t.id);
    });

    li.appendChild(nameSpan);
    li.appendChild(amountSpan);
    li.appendChild(categorySpan);
    li.appendChild(deleteBtn);
    list.appendChild(li);
  });
}

function renderChart() {
  var canvas = document.getElementById('expense-chart');
  var emptyState = document.getElementById('chart-empty-state');

  // Destroy existing instance
  if (chartInstance) {
    chartInstance.destroy();
    chartInstance = null;
  }

  // Handle missing Chart.js (CDN failure)
  if (typeof window.Chart === 'undefined') {
    if (emptyState) {
      emptyState.textContent = 'Chart unavailable — Chart.js could not be loaded.';
    }
    if (canvas) canvas.style.display = 'none';
    return;
  }

  // Empty state when no transactions
  if (transactions.length === 0) {
    if (emptyState) {
      emptyState.textContent = 'No spending data yet. Add a transaction to see the chart.';
    }
    if (canvas) canvas.style.display = 'none';
    return;
  }

  // Show canvas, clear empty state
  if (emptyState) emptyState.textContent = '';
  if (canvas) canvas.style.display = '';

  chartInstance = new window.Chart(canvas, {
    type: 'pie',
    data: computeChartData(),
    options: {
      responsive: true,
      plugins: {
        legend: { position: 'bottom' }
      }
    }
  });
}

// ---------------------------------------------------------------------------
// Sort
// ---------------------------------------------------------------------------

function getSortedTransactions() {
  var copy = transactions.slice();
  if (sortOrder === 'amount-asc')   copy.sort(function(a, b) { return a.amount - b.amount; });
  if (sortOrder === 'amount-desc')  copy.sort(function(a, b) { return b.amount - a.amount; });
  if (sortOrder === 'category-asc') copy.sort(function(a, b) { return a.category.localeCompare(b.category); });
  return copy; // 'default' returns insertion-order copy
}

// ---------------------------------------------------------------------------
// Spending Limit
// ---------------------------------------------------------------------------

function validateLimit(value) {
  if (value === '') {
    return { valid: false };
  }
  var parsed = parseFloat(value);
  if (isNaN(parsed) || parsed <= 0) {
    return { valid: false, error: 'Spending limit must be a positive number.' };
  }
  return { valid: true };
}

function computeHighlights(sorted) {
  var highlighted = new Set();
  if (spendingLimit === null || spendingLimit <= 0) return highlighted;
  var running = 0;
  var over = false;
  sorted.forEach(function(t) {
    running += t.amount;
    if (!over && running > spendingLimit) over = true;
    if (over) highlighted.add(t.id);
  });
  return highlighted;
}

function setSpendingLimit(value) {
  var result = validateLimit(value);
  var errorEl = document.getElementById('error-limit');
  if (!result.valid) {
    if (errorEl && result.error) {
      errorEl.textContent = result.error;
    }
    return;
  }
  spendingLimit = parseFloat(value);
  if (errorEl) errorEl.textContent = '';
  savePreferences();
  render();
}

function clearSpendingLimit() {
  spendingLimit = null;
  localStorage.removeItem(SPENDING_LIMIT_KEY);
  render();
}

// ---------------------------------------------------------------------------
// Theme
// ---------------------------------------------------------------------------

function applyTheme(t) {
  if (t === 'dark') {
    document.documentElement.setAttribute('data-theme', 'dark');
  } else {
    document.documentElement.removeAttribute('data-theme');
  }
  var btn = document.getElementById('theme-toggle');
  if (btn) {
    if (t === 'dark') {
      btn.textContent = '☀️ Light Mode';
      btn.setAttribute('aria-label', 'Switch to light mode');
    } else {
      btn.textContent = '🌙 Dark Mode';
      btn.setAttribute('aria-label', 'Switch to dark mode');
    }
  }
}

function toggleTheme() {
  theme = (theme === 'light') ? 'dark' : 'light';
  applyTheme(theme);
  savePreferences();
}

// ---------------------------------------------------------------------------
// Top-level render
// ---------------------------------------------------------------------------

function render() {
  renderBalance();
  renderList();
  renderChart();
}

// ---------------------------------------------------------------------------
// Init
// ---------------------------------------------------------------------------

function init() {
  transactions = loadFromStorage();
  loadPreferences();
  applyTheme(theme);

  var sortControl = document.getElementById('sort-control');
  if (sortControl) {
    sortControl.value = sortOrder;
    sortControl.addEventListener('change', function () {
      sortOrder = sortControl.value;
      savePreferences();
      render();
    });
  }

  var limitInput = document.getElementById('limit-input');
  var setLimitBtn = document.getElementById('set-limit-btn');

  if (limitInput) {
    if (spendingLimit !== null) {
      limitInput.value = spendingLimit;
    }
  }

  function applyLimitFromInput() {
    var val = limitInput.value.trim();
    var errorEl = document.getElementById('error-limit');
    if (val === '') {
      if (errorEl) errorEl.textContent = '';
      clearSpendingLimit();
    } else {
      setSpendingLimit(val);
    }
  }

  if (setLimitBtn) {
    setLimitBtn.addEventListener('click', applyLimitFromInput);
  }

  if (limitInput) {
    limitInput.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') {
        e.preventDefault();
        applyLimitFromInput();
      }
    });
  }

  render();

  var themeToggle = document.getElementById('theme-toggle');
  if (themeToggle) {
    themeToggle.addEventListener('click', toggleTheme);
  }

  var form = document.getElementById('transaction-form');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      clearErrors();
      var name = document.getElementById('item-name').value;
      var amount = document.getElementById('amount').value;
      var category = document.getElementById('category').value;
      var result = validateForm(name, amount, category);
      if (!result.valid) {
        showErrors(result.errors);
        return;
      }
      addTransaction(name, amount, category);
    });
  }
}

init();
