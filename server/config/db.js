const mongoose = require('mongoose');

// Connects to MongoDB using the URI from environment variables.
const connectDB = async (uri) => {
  if (!uri) throw new Error('MONGO_URI is not defined. Create server/.env from .env.example');
  const conn = await mongoose.connect(uri);
  console.log(`MongoDB connected: ${conn.connection.host}`);
  return conn;
};

module.exports = connectDB;
