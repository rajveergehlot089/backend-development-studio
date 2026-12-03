/**
 * MongoDB Native Driver CRUD Demo
 * Demonstrates MongoClient connection, insertOne, find, updateOne, deleteOne, and ObjectId.
 * Set MONGODB_URI in your environment (defaults to local MongoDB for dev).
 */

const { MongoClient, ObjectId } = require('mongodb');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017';
const DB_NAME = process.env.DB_NAME || 'backend_studio_demo';

async function runCrudDemo() {
  const client = new MongoClient(MONGODB_URI);

  try {
    await client.connect();
    console.log('Connected to MongoDB');

    const db = client.db(DB_NAME);
    const items = db.collection('items');

    // 1. Create (insertOne)
    const insertResult = await items.insertOne({
      name: 'Studio Headphones',
      category: 'Audio',
      price: 129.99,
      inStock: true,
      createdAt: new Date(),
    });
    const insertedId = insertResult.insertedId;
    console.log('Inserted ID:', insertedId.toString());

    // 2. Read (findOne by ObjectId & find all)
    const foundItem = await items.findOne({ _id: new ObjectId(insertedId) });
    console.log('Found item:', foundItem);

    const allItems = await items.find({}).limit(5).toArray();
    console.log('Sample items count:', allItems.length);

    // 3. Update (updateOne)
    const updateResult = await items.updateOne(
      { _id: new ObjectId(insertedId) },
      { $set: { price: 119.99, updatedAt: new Date() } }
    );
    console.log('Modified count:', updateResult.modifiedCount);

    // 4. Delete (deleteOne)
    const deleteResult = await items.deleteOne({ _id: new ObjectId(insertedId) });
    console.log('Deleted count:', deleteResult.deletedCount);
  } catch (err) {
    console.error('MongoDB CRUD error:', err.message);
    process.exitCode = 1;
  } finally {
    await client.close();
    console.log('MongoDB connection closed.');
  }
}

runCrudDemo();
