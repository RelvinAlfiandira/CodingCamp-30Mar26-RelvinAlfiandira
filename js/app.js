// Expense Tracker — js/app.js

var STORAGE_KEY = 'expense-tracker-transactions';

// In-memory state
var transactions = [];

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

  transactions.forEach(function (t) {
    var li = document.createElement('li');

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
  render();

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
