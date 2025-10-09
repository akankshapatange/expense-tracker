const mongoose = require('mongoose');
const User = require('../src/models/User');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const run = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/expense-tracker');
    const email = process.argv[2];
    if (!email) {
      console.error('Usage: node find-user.js <email>');
      process.exit(1);
    }
    const user = await User.findOne({ email }).lean();
    if (!user) {
      console.log('User not found');
      process.exit(0);
    }
    console.log('Found user:', JSON.stringify(user, null, 2));
    process.exit(0);
  } catch (err) {
    console.error('Error:', err.message);
    process.exit(2);
  }
};

run();
