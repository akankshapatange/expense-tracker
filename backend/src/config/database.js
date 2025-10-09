const mongoose = require('mongoose');

let _isConnected = false;

const connectDB = async () => {
  try {
    // support multiple env var names for compatibility
    let uri = process.env.MONGODB_URI || process.env.MONGO_URI || process.env.DATABASE_URL;

    if (!uri || typeof uri !== 'string') {
      if ((process.env.NODE_ENV || 'development') === 'development') {
        // eslint-disable-next-line no-console
        console.warn('MONGODB_URI not set — falling back to mongodb://127.0.0.1:27017/expense-tracker for development');
        uri = 'mongodb://127.0.0.1:27017/expense-tracker';
      } else {
        throw new Error('MongoDB connection string is not set. Please define MONGODB_URI in your .env');
      }
    }

    const MONGODB_URI = "mongodb+srv://akankshapatange22:Akanksha01@cluster0.dozvp.mongodb.net/expense_tracker"


    const conn = await mongoose.connect(MONGODB_URI, {
      // these options are safe defaults for modern mongoose versions
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    // eslint-disable-next-line no-console
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    _isConnected = true;
    return true;
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error(`MongoDB connection error: ${error.message}`);
    // do not exit — return false so the server can continue running in degraded mode
    return false;
  }
};

const isDbConnected = () => _isConnected;

module.exports = connectDB;
module.exports.isDbConnected = isDbConnected;