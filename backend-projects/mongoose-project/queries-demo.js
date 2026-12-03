/**
 * Mongoose Select Queries Demo
 * Demonstrates $gt, $lt, $and, $or, sort, limit, skip, safe RegExp, $exists, $type,
 * and dynamic query building (addCondition / orCondition).
 */

const mongoose = require('mongoose');
const Product = require('./models/Product');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/backend_studio_demo';

function escapeRegex(input) {
  return String(input).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function buildDynamicQuery({ minPrice, maxPrice, search, categories = [] }) {
  const andConditions = [];

  const addCondition = (cond) => andConditions.push(cond);
  const orCondition = (conds) => {
    if (conds.length > 0) andConditions.push({ $or: conds });
  };

  if (typeof minPrice === 'number') addCondition({ price: { $gt: minPrice } });
  if (typeof maxPrice === 'number') addCondition({ price: { $lt: maxPrice } });

  if (search) {
    const safePattern = new RegExp(escapeRegex(search), 'i');
    addCondition({ name: safePattern });
  }

  if (categories.length > 0) {
    orCondition(categories.map((cat) => ({ category: cat })));
  }

  // Ensure tags field exists and is an array/string ($exists, $type)
  addCondition({ tags: { $exists: true, $type: 'string' } });

  return andConditions.length > 0 ? { $and: andConditions } : {};
}

async function runQueriesDemo() {
  try {
    await mongoose.connect(MONGODB_URI);

    const filter = buildDynamicQuery({
      minPrice: 20,
      maxPrice: 200,
      search: 'Pro',
      categories: ['electronics', 'books'],
    });

    const results = await Product.find(filter)
      .sort({ price: 1 })
      .skip(0)
      .limit(10)
      .lean();

    console.log('Query filter:', JSON.stringify(filter));
    console.log('Matched products:', results.length);
  } catch (err) {
    console.error('Mongoose queries error:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

runQueriesDemo();
