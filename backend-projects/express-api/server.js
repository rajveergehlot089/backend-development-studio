/**
 * Express API & EJS Dynamic Rendering Demo
 * Demonstrates application-level middleware, router-level middleware, JSON/HTML responses, and 404 handling.
 */

const path = require('path');
const express = require('express');
const { requireApiKey } = require('./middleware/auth');

const app = express();
const PORT = process.env.PORT || 3002;

// Synthetic data
const products = [
  { id: 1, name: 'Mechanical Keyboard', price: 89.99, category: 'Peripherals' },
  { id: 2, name: 'USB-C Hub', price: 34.5, category: 'Accessories' },
  { id: 3, name: 'Ergonomic Mouse', price: 49.0, category: 'Peripherals' },
];

// View engine setup
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Application-level middleware
app.use(express.json());
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// HTML response via EJS
app.get('/', (req, res) => {
  res.render('home', {
    title: 'Express API & EJS Studio',
    products,
  });
});

// Public JSON routes
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', uptime: process.uptime() });
});

app.get('/api/products', (req, res) => {
  res.json({ count: products.length, data: products });
});

// Router-level middleware example
const adminRouter = express.Router();
adminRouter.use(requireApiKey);

adminRouter.post('/products', (req, res) => {
  const { name, price, category } = req.body || {};
  if (!name || typeof price !== 'number') {
    return res.status(400).json({ error: 'name (string) and price (number) are required.' });
  }
  const newProduct = {
    id: products.length + 1,
    name: String(name).trim(),
    price,
    category: category ? String(category).trim() : 'General',
  };
  products.push(newProduct);
  return res.status(201).json({ data: newProduct });
});

app.use('/api/admin', adminRouter);

// 404 middleware
app.use((req, res) => {
  res.status(404).json({ error: 'Not Found', path: req.originalUrl });
});

// Global error-handling middleware
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err.message);
  res.status(500).json({ error: 'Internal Server Error' });
});

app.listen(PORT, () => {
  console.log(`Express API listening at http://localhost:${PORT}`);
});
