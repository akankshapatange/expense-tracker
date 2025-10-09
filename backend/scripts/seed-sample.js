// Seed some sample transactions for the first user
const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const Transaction = require('../src/models/Transaction');
const User = require('../src/models/User');

(async () => {
  try {
    // eslint-disable-next-line no-console
    console.log('Seeding sample income/expense...');
    await mongoose.connect(process.env.MONGODB_URI);
    const user = await User.findOne();
    if (!user) {
      // eslint-disable-next-line no-console
      console.log('No user found. Create a user first.');
      process.exit(0);
    }
    await Transaction.deleteMany({ user: user._id });
    await Transaction.insertMany([
      { user: user._id, amount: 1200, type: 'income', category: 'Salary' },
      { user: user._id, amount: 200, type: 'expense', category: 'Food' },
      { user: user._id, amount: 100, type: 'expense', category: 'Transport' },
    ]);
    // eslint-disable-next-line no-console
    console.log('Done');
    process.exit(0);
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('Seed error:', err && err.message ? err.message : err);
    process.exit(1);
  }
})();
