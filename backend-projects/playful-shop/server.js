/**
 * Playful Shop — Unified Product Management Backend
 * Combines Express REST, validation middleware, and an in-memory store fallback
 * so it runs out of the box without requiring a live MongoDB daemon.
 */

const express = require('express');

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3005;

// Synthetic in-memory product catalog
const products = [
  { id: 1, name: 'Pixelated Desk Lamp', price: 42.0, category: 'Home', inStock: true },
  { id: 2, name: 'Retro Mechanical Keycap Set', price: 29.5, category: 'Peripherals', inStock: true },
  { id: 3, name: 'Cloud Wrist Rest', price: 18.0, category: 'Accessories', inStock: false },
];

let nextId = 4;

function validateProductPayload(req, res, next) {
  const { name, price, category } = req.body || {};
  const errors = [];

  if (!name || typeof name !== 'string' || name.trim().length < 2) {
    errors.push('name must be a string with at least 2 characters');
  }
  if (typeof price !== 'number' || Number.isNaN(price) || price < 0) {
    errors.push('price must be a non-negative number');
  }
  if (category !== undefined && typeof category !== 'string') {
    errors.push('category must be a string when provided');
  }

  if (errors.length > 0) {
    return res.status(400).json({ error: 'Validation failed', details: errors });
  }

  return next();
}

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', store: 'in-memory-fallback', count: products.length });
});

app.get('/api/products', (req, res) => {
  const { category, inStock } = req.query;
  let result = products;

  if (category) {
    result = result.filter((p) => p.category.toLowerCase() === String(category).toLowerCase());
  }
  if (inStock !== undefined) {
    const flag = inStock === 'true';
    result = result.filter((p) => p.inStock === flag);
  }

  res.json({ count: result.length, data: result });
});

app.get('/api/products/:id', (req, res) => {
  const id = Number(req.params.id);
  const product = products.find((p) => p.id === id);
  if (!product) {
    return res.status(404).json({ error: 'Product not found' });
  }
  return res.json({ data: product });
});

app.post('/api/products', validateProductPayload, (req, res) => {
  const { name, price, category = 'General', inStock = true } = req.body;
  const created = {
    id: nextId++,
    name: name.trim(),
    price,
    category: category.trim(),
    inStock: Boolean(inStock),
  };
  products.push(created);
  res.status(201).json({ data: created });
});

app.delete('/api/products/:id', (req, res) => {
  const id = Number(req.params.id);
  const index = products.findIndex((p) => p.id === id);
  if (index === -1) {
    return res.status(404).json({ error: 'Product not found' });
  }
  const [removed] = products.splice(index, 1);
  return res.json({ deleted: removed });
});

app.use((req, res) => {
  res.status(404).json({ error: 'Not Found', path: req.originalUrl });
});

app.use((err, req, res, next) => {
  console.error('Playful Shop error:', err.message);
  res.status(500).json({ error: 'Internal Server Error' });
});

app.listen(PORT, () => {
  console.log(`Playful Shop API listening at http://localhost:${PORT}`);
});
