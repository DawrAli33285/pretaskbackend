const mongoose = require('mongoose');
const { mongoUri } = require('../utils/config');

// Reused across warm serverless invocations
const cache = global._mongooseCache || (global._mongooseCache = { promise: null });

async function connectDB(uri = mongoUri) {
  if (mongoose.connection.readyState === 1) return mongoose.connection;

  if (!cache.promise) {
    cache.promise = mongoose
      .connect(uri, { bufferCommands: false, serverSelectionTimeoutMS: 8000 })
      .catch((err) => {
        cache.promise = null; // allow a retry on the next request
        throw err;
      });
  }
  await cache.promise;
  return mongoose.connection;
}

module.exports = connectDB;