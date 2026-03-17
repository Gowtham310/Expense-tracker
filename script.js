// DOM Elements
const form = document.getElementById('transaction-form');
const description = document.getElementById('description');
const amount = document.getElementById('amount');
const date = document.getElementById('date');
const category = document.getElementById('category');
const typeRadios = document.querySelectorAll('input[name="type"]');

const balanceEl = document.getElementById('total-balance');
const incomeEl = document.getElementById('total-income');
const expenseEl = document.getElementById('total-expense');
const list = document.getElementById('transaction-list');

// Local Storage for persistence
const localStorageTransactions = JSON.parse(localStorage.getItem('transactions'));
let transactions = localStorage.getItem('transactions') !== null ? localStorageTransactions : [];

// Generate random ID
function generateID() {
    return Math.floor(Math.random() * 100000000);
}

// Format money
function formatMoney(num) {
    // Format using Indian Numbering System
    return '₹' + num.toLocaleString('en-IN', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}

// Add transaction
function addTransaction(e) {
    e.preventDefault();

    if (description.value.trim() === '' || amount.value.trim() === '' || date.value === '' || category.value === '') {
        alert('Please fill in all fields');
        return;
    }

    let typeValue = 'expense';
    typeRadios.forEach(radio => {
        if (radio.checked) {
            typeValue = radio.value;
        }
    });

    const transaction = {
        id: generateID(),
        desc: description.value,
        amount: +amount.value,
        date: date.value,
        category: category.value,
        type: typeValue
    };

    transactions.push(transaction);

    addTransactionDOM(transaction);
    updateValues();
    updateLocalStorage();

    // Reset Form
    description.value = '';
    amount.value = '';
    date.value = '';
    category.value = '';
}

// Add transaction to DOM list
function addTransactionDOM(transaction) {
    // Remove empty state if it exists
    const emptyState = document.querySelector('.empty-state');
    if (emptyState) {
        emptyState.style.display = 'none';
    }

    const item = document.createElement('li');
    item.classList.add('transaction-item', transaction.type);

    item.innerHTML = `
        <div class="txn-info">
            <span class="txn-desc">${transaction.desc}</span>
            <div class="txn-meta">
                <span class="txn-badge"><i class="fa-regular fa-calendar"></i> ${transaction.date}</span>
                <span class="txn-badge"><i class="fa-solid fa-tag"></i> ${transaction.category}</span>
            </div>
        </div>
        <div class="txn-right">
            <span class="txn-amount">${transaction.type === 'income' ? '+' : '-'}${formatMoney(transaction.amount)}</span>
            <button class="btn-delete" onclick="removeTransaction(${transaction.id})">
                <i class="fa-solid fa-trash"></i>
            </button>
        </div>
    `;

    list.appendChild(item);
}

// Update the balance, income and expense
function updateValues() {
    const incomeTotal = transactions
        .filter(t => t.type === 'income')
        .reduce((acc, t) => acc + t.amount, 0);

    const expenseTotal = transactions
        .filter(t => t.type === 'expense')
        .reduce((acc, t) => acc + t.amount, 0);

    const total = incomeTotal - expenseTotal;

    balanceEl.innerText = `${total < 0 ? '-' : ''}${formatMoney(Math.abs(total))}`;
    incomeEl.innerText = `+${formatMoney(incomeTotal)}`;
    expenseEl.innerText = `-${formatMoney(expenseTotal)}`;

    // Toggle empty state
    const emptyState = document.querySelector('.empty-state');
    if (transactions.length === 0 && emptyState) {
        emptyState.style.display = 'block';
    } else if (transactions.length === 0 && !emptyState) {
        list.innerHTML = `
            <div class="empty-state">
                <i class="fa-solid fa-receipt"></i>
                <p>No transactions yet. Start adding some!</p>
            </div>
        `;
    }
}

// Remove transaction by ID
function removeTransaction(id) {
    transactions = transactions.filter(transaction => transaction.id !== id);
    updateLocalStorage();
    init();
}

// Update local storage
function updateLocalStorage() {
    localStorage.setItem('transactions', JSON.stringify(transactions));
}

// Init App
function init() {
    list.innerHTML = '';
    
    if (transactions.length === 0) {
        list.innerHTML = `
            <div class="empty-state">
                <i class="fa-solid fa-receipt"></i>
                <p>No transactions yet. Start adding some!</p>
            </div>
        `;
    } else {
        transactions.forEach(addTransactionDOM);
    }
    
    updateValues();

    // Set today's date as default
    const today = new Date().toISOString().split('T')[0];
    date.value = today;
}

init();

form.addEventListener('submit', addTransaction);
