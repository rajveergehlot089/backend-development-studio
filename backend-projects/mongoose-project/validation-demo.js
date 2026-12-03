/**
 * Mongoose Validation Demo
 * Demonstrates schema validation rules without even needing a live DB for `validateSync()`.
 */

const mongoose = require('mongoose');
const User = require('./models/User');

function runValidationDemo() {
  const validUser = new User({
    username: 'alex_dev',
    email: 'alex@example.com',
    age: 25,
    role: 'student',
    skills: ['Node.js', 'Express'],
  });

  const validErr = validUser.validateSync();
  console.log('Valid user errors:', validErr ? validErr.message : 'None (Passed)');

  const invalidUser = new User({
    username: 'ab', // too short (minLength: 3)
    email: 'not-an-email', // fails match
    age: 10, // fails min: 13
    role: 'superuser', // fails enum
    skills: Array.from({ length: 12 }, (_, i) => `skill-${i}`), // fails custom validate
  });

  const invalidErr = invalidUser.validateSync();
  if (invalidErr) {
    console.log('Invalid user caught expected validation errors:');
    Object.keys(invalidErr.errors).forEach((field) => {
      console.log(` - ${field}: ${invalidErr.errors[field].message}`);
    });
  }

  // Close default mongoose connection if any was opened
  if (mongoose.connection.readyState !== 0) {
    mongoose.disconnect();
  }
}

runValidationDemo();
