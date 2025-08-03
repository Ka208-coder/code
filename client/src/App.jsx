import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Pie } from 'react-chartjs-2';
import 'chart.js/auto';
import './App.css';

const App = () => {
  const [transactions, setTransactions] = useState([]);
  const [form, setForm] = useState({ title: '', amount: '', category: '', type: 'expense' });

  useEffect(() => {
    fetchTransactions();
  }, []);

  const fetchTransactions = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/transactions');
      setTransactions(res.data);
    } catch (err) {
      console.error('Error fetching transactions:', err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title || !form.amount || !form.category) return;

    const res = await axios.post('http://localhost:5000/api/transactions', {
      ...form,
      amount: parseFloat(form.amount),
    });

    setTransactions([...transactions, res.data]);
    setForm({ title: '', amount: '', category: '', type: 'expense' });
  };

  const handleDelete = async (id) => {
    await axios.delete(`http://localhost:5000/api/transactions/${id}`);
    setTransactions(transactions.filter((txn) => txn.id !== id));
  };

  const income = transactions
    .filter((t) => t.type === 'income')
    .reduce((a, b) => a + b.amount, 0);

  const expenses = transactions.filter((t) => t.type === 'expense');

  const expenseData = expenses.reduce((acc, curr) => {
    acc[curr.category] = (acc[curr.category] || 0) + curr.amount;
    return acc;
  }, {});

  const expenseLabels = Object.keys(expenseData);
  const expenseAmounts = Object.values(expenseData);
  const expenseColors = ['#f87171', '#60a5fa', '#34d399', '#facc15', '#a78bfa', '#fb923c', '#c084fc', '#a3e635'];

  const chartData = {
    labels: ['Income', ...expenseLabels],
    datasets: [{
      data: [income, ...expenseAmounts],
      backgroundColor: ['#22c55e', ...expenseColors.slice(0, expenseLabels.length)],
    }]
  };

  return (
  <div className="bg-gray-100 min-h-screen flex items-center justify-center px-4 py-10 ml-10">
    <div className="w-full max-w-7xl">
      <h1 className="text-3xl font-bold text-center text-blue-700 mb-8">💰 Budget Tracker</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* 1. ➕ Add Transaction */}
        <div className="bg-white shadow-lg rounded-2xl p-6 ">
          <h2 className="text-xl font-bold mb-4 text-gray-800 text-center">➕ Add Transaction</h2>
          <form onSubmit={handleSubmit} className="space-y-3">
            <input
              type="text"
              placeholder="Title"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="input-style"
            />
            <input
              type="number"
              placeholder="Amount"
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
              className="input-style"
            />
            <input
              type="text"
              placeholder="Category"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="input-style"
            />
            <select
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
              className="input-style"
            >
              <option value="expense">Expense</option>
              <option value="income">Income</option>
            </select>
            <button type="submit" className="btn-primary">➕ Add</button>
          </form>
        </div>

        {/* 2. 🧾 Transactions */}
        <div className="bg-white shadow-lg rounded-2xl p-6">
          <h2 className="text-xl font-bold mb-4 text-gray-800">🧾 Transactions</h2>
          <ul className="space-y-3 max-h-[400px] overflow-y-auto pr-2">
            {transactions.map((txn) => (
              <li
                key={txn.id}
                className="flex justify-between items-center border p-2 rounded hover:shadow-sm transition"
              >
                <div>
                  <p className="font-medium">{txn.title}</p>
                  <p className="text-sm text-gray-500">{txn.category} | {txn.type}</p>
                </div>
                <div className="text-right">
                  <p className={`font-bold ${txn.type === 'expense' ? 'text-red-600' : 'text-green-600'}`}>
                    ${txn.amount}
                  </p>
                  <button
                    onClick={() => handleDelete(txn.id)}
                    className="text-sm text-red-500 hover:underline"
                  >
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* 3. 📊 Summary */}
        <div className="bg-white shadow-lg rounded-2xl p-6">
          <h2 className="text-xl font-bold mb-4 text-gray-800">📊 Summary</h2>
          <div className="space-y-2 text-gray-700 mb-4">
            <p>💵 Income: <span className="font-semibold text-green-600">${income.toFixed(2)}</span></p>
            <p>💸 Expense: <span className="font-semibold text-red-600">${expenses.reduce((a, b) => a + b.amount, 0).toFixed(2)}</span></p>
            <p>🧮 Balance: <span className="font-semibold">${(income - expenses.reduce((a, b) => a + b.amount, 0)).toFixed(2)}</span></p>
          </div>
        </div>

        {/* 4. 📌 Breakdown Chart */}
        <div className="bg-white shadow-lg rounded-2xl p-6">
          <h2 className="text-xl font-bold mb-4 text-gray-800">📌 Breakdown</h2>
          {chartData.labels.length > 1 ? (
            <div className="w-full mx-auto">
              <Pie data={chartData} />
            </div>
          ) : (
            <p className="text-sm text-gray-400 text-center">No chart data to display.</p>
          )}
        </div>
      </div>
    </div>
  </div>
);

};

export default App;
