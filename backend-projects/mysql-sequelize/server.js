/**
 * Express + MySQL2 + Sequelize ORM Product API
 * Uses environment variables for DB credentials (never hardcode production secrets).
 */

const express = require('express');
const { Sequelize } = require('sequelize');
const { defineProductModel } = require('./models/Product');

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3003;
const DB_NAME = process.env.MYSQL_DB || 'backend_studio';
const DB_USER = process.env.MYSQL_USER || 'root';
const DB_PASS = process.env.MYSQL_PASSWORD || '';
const DB_HOST = process.env.MYSQL_HOST || '127.0.0.1';

const sequelize = new Sequelize(DB_NAME, DB_USER, DB_PASS, {
  host: DB_HOST,
  dialect: 'mysql',
  logging: false,
});

const Product = defineProductModel(sequelize);

app.get('/api/products', async (req, res, next) => {
  try {
    const items = await Product.findAll({ order: [['id', 'ASC']] });
    res.json({ count: items.length, data: items });
  } catch (err) {
    next(err);
  }
});

app.post('/api/products', async (req, res, next) => {
  try {
    const { name, price, category } = req.body || {};
    if (!name || price === undefined) {
      return res.status(400).json({ error: 'name and price are required.' });
    }
    const created = await Product.create({ name, price, category });
    return res.status(201).json({ data: created });
  } catch (err) {
    return next(err);
  }
});

app.use((err, req, res, next) => {
  console.error('Sequelize API error:', err.message);
  res.status(500).json({ error: 'Database or Server Error', message: err.message });
});

async function startServer() {
  try {
    await sequelize.authenticate();
    await sequelize.sync();
    app.listen(PORT, () => {
      console.log(`MySQL Sequelize API listening at http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Failed to connect to MySQL:', err.message);
    process.exit(1);
  }
}

startServer();
