const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: [true, 'Username is required'],
      minLength: [3, 'Username must be at least 3 characters'],
      maxLength: [24, 'Username cannot exceed 24 characters'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please provide a valid email address'],
      lowercase: true,
      trim: true,
    },
    age: {
      type: Number,
      min: [13, 'Minimum age is 13'],
      max: [120, 'Maximum age is 120'],
    },
    role: {
      type: String,
      enum: {
        values: ['student', 'instructor', 'admin'],
        message: '{VALUE} is not a supported role',
      },
      default: 'student',
    },
    skills: {
      type: [String],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length <= 10,
        message: 'You can specify at most 10 skills',
      },
      default: [],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);
