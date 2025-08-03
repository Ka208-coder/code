// server/server.js
const express = require('express');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

let transactions = [];

app.get('/api/transactions', (req, res) => {
  res.json(transactions);
});

app.post('/api/transactions', (req, res) => {
  const { title, amount, category, type } = req.body;

  if (!title || amount <= 0 || !['income', 'expense'].includes(type)) {
    return res.status(400).json({ error: 'Invalid input' });
  }

  const newTransaction = {
    id: uuidv4(),
    title,
    amount,
    category,
    type,
    date: new Date().toISOString(),
  };

  transactions.push(newTransaction);
  res.status(201).json(newTransaction);
});

app.delete('/api/transactions/:id', (req, res) => {
  const { id } = req.params;
  transactions = transactions.filter((txn) => txn.id !== id);
  res.status(204).send();
});

app.listen(PORT, () => {
  console.log(`✅ Server running at http://localhost:${PORT}`);
});
