/**
 * MongoDB Aggregation Pipeline Demo
 * Demonstrates $match, $group, $sum, $avg, and $sort.
 */

const { MongoClient } = require('mongodb');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017';
const DB_NAME = process.env.DB_NAME || 'backend_studio_demo';

async function runAggregationDemo() {
  const client = new MongoClient(MONGODB_URI);

  try {
    await client.connect();
    const db = client.db(DB_NAME);
    const orders = db.collection('orders_demo');

    // Seed synthetic orders
    await orders.deleteMany({});
    await orders.insertMany([
      { category: 'Electronics', amount: 250, status: 'paid' },
      { category: 'Electronics', amount: 150, status: 'paid' },
      { category: 'Books', amount: 40, status: 'paid' },
      { category: 'Books', amount: 60, status: 'pending' },
      { category: 'Home', amount: 120, status: 'paid' },
    ]);

    const pipeline = [
      { $match: { status: 'paid' } },
      {
        $group: {
          _id: '$category',
          totalRevenue: { $sum: '$amount' },
          averageOrder: { $avg: '$amount' },
          orderCount: { $sum: 1 },
        },
      },
      { $sort: { totalRevenue: -1 } },
    ];

    const results = await orders.aggregate(pipeline).toArray();
    console.log('Aggregation Results (Paid Orders by Category):');
    console.table(results);
  } catch (err) {
    console.error('MongoDB Aggregation error:', err.message);
    process.exitCode = 1;
  } finally {
    await client.close();
  }
}

runAggregationDemo();
