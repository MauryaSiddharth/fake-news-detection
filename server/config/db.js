/**
 * MongoDB Atlas Connection Module using Mongoose
 */

const mongoose = require('mongoose');

const connectDB = async () => {
  const uri = process.env.MONGODB_URI;

  if (!uri || uri.includes('<username>') || uri.includes('user:pass')) {
    console.warn('\n======================================================');
    console.warn('⚠️  MONGODB_URI is not configured with valid Atlas credentials.');
    console.warn('⚠️  Please add your MongoDB Atlas connection string to server/.env:');
    console.warn('    MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/fake_news_db');
    console.warn('======================================================\n');
    return false;
  }

  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 8000,
    });
    console.log(`✅ MongoDB Atlas Connected: ${conn.connection.host}`);
    return true;
  } catch (error) {
    console.error(`❌ MongoDB Connection Error: ${error.message}`);
    console.error('Make sure your IP address is whitelisted in MongoDB Atlas Network Access (e.g. 0.0.0.0/0).');
    return false;
  }
};

const isConnected = () => {
  return mongoose.connection.readyState === 1;
};

module.exports = { connectDB, isConnected };
