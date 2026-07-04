const mongoose = require('mongoose');
const env = require('./env');

const connectDB = async () => {
  if (!env.DATABASE_URL) {
    throw new Error('DATABASE_URL is not defined in environment variables');
  }

  mongoose.set('strictQuery', true);

  await mongoose.connect(env.DATABASE_URL);

  console.log(`MongoDB connected: ${mongoose.connection.host}/${mongoose.connection.name}`);
};

mongoose.connection.on('error', (err) => {
  console.error('MongoDB connection error:', err.message);
});

mongoose.connection.on('disconnected', () => {
  console.warn('MongoDB disconnected');
});

module.exports = connectDB;
