const mongoose = require('mongoose');
const { mongoUri } = require('../utils/config');

async function connectDB(uri = mongoUri) {
  await mongoose.connect(uri);
}

module.exports = connectDB;
