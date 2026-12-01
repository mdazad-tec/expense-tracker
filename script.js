let expenses = JSON.parse(localStorage.getItem('expenses')) || [
  { id: 1, title: 'Wi-Fi & Mobile Bill', amount: 1199, category: 'Bills', date: '2026-12-01' },
  { id: 2, title: 'Groceries & Fruits', amount: 2450, category: 'Food', date: '2026-12-02' },
  { id: 3, title: 'Metro & Fuel', amount: 850, category: 'Transport', date: '2026-12-03' }
];

let monthlyBudget = Number(localStorage.getItem('monthlyBudget')) || 15000;
let chartInstance = null;

const budgetInput = document.getElementById('budgetInput');
const setBudgetBtn = document.getElementById('setBudgetBtn');
const expenseForm = document.getElementById('expenseForm');
const transactionList = document.getElementById('transactionList');
const filterCategory = document.getElementById('filterCategory');

budgetInput.value = monthlyBudget;

setBudgetBtn.addEventListener('click', () => {
  const val = Number(budgetInput.value);
  if (val > 0) {
    monthlyBudget = val;
    localStorage.setItem('monthlyBudget', monthlyBudget);
    updateUI();
  }
});

expenseForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const newExpense = {
    id: Date.now(),
    title: document.getElementById('title').value,
    amount: Number(document.getElementById('amount').value),
    category: document.getElementById('category').value,
    date: document.getElementById('date').value
  };

  expenses.unshift(newExpense);
  saveAndRefresh();
  expenseForm.reset();
});

filterCategory.addEventListener('change', updateUI);

function deleteExpense(id) {
  expenses = expenses.filter(item => item.id !== id);
  saveAndRefresh();
}

function saveAndRefresh() {
  localStorage.setItem('expenses', JSON.stringify(expenses));
  updateUI();
}

function updateUI() {
  const totalExpense = expenses.reduce((sum, item) => sum + item.amount, 0);
  const remaining = monthlyBudget - totalExpense;

  document.getElementById('totalBudget').textContent = `₹${monthlyBudget.toLocaleString()}`;
  document.getElementById('totalExpense').textContent = `₹${totalExpense.toLocaleString()}`;
  
  const remEl = document.getElementById('remainingBalance');
  remEl.textContent = `₹${remaining.toLocaleString()}`;
  remEl.className = remaining < 0 ? 'danger' : 'success';

  const alertBanner = document.getElementById('alertBanner');
  if (totalExpense >= monthlyBudget * 0.8) {
    alertBanner.classList.remove('hidden');
  } else {
    alertBanner.classList.add('hidden');
  }

  renderTable();
  renderChart();
}

function renderTable() {
  const selected = filterCategory.value;
  const filtered = selected === 'All'
    ? expenses
    : expenses.filter(e => e.category === selected);

  transactionList.innerHTML = filtered.map(item => `
    <tr>
      <td>${item.title}</td>
      <td>${item.category}</td>
      <td>${item.date}</td>
      <td>₹${item.amount.toLocaleString()}</td>
      <td><button class="delete-btn" onclick="deleteExpense(${item.id})">Delete</button></td>
    </tr>
  `).join('');
}

function renderChart() {
  const categories = ['Food', 'Transport', 'Shopping', 'Bills', 'Entertainment', 'Other'];
  const totals = categories.map(cat =>
    expenses.filter(e => e.category === cat).reduce((sum, e) => sum + e.amount, 0)
  );

  const ctx = document.getElementById('expenseChart').getContext('2d');
  if (chartInstance) chartInstance.destroy();

  chartInstance = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: categories,
      datasets: [{
        data: totals,
        backgroundColor: ['#38bdf8', '#4ade80', '#facc15', '#f87171', '#c084fc', '#94a3b8'],
        borderWidth: 0
      }]
    },
    options: {
      plugins: {
        legend: {
          labels: { color: '#f8fafc' }
        }
      }
    }
  });
}

updateUI();
