const mongoose = require('mongoose');

async function connectDB() {
  const url = process.env.MONGODB_URL;

  if (!url) {
    throw new Error('MONGODB_URL is missing from the environment');
  }

  await mongoose.connect(url);
  console.log('Connected to MongoDB');
}

module.exports = connectDB;
