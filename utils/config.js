module.exports = {
    port: process.env.PORT || 5000,
    jwtSecret: process.env.JWT_SECRET || 'dev-only-secret',
    jwtExpiresIn: process.env.JWT_EXPIRES_IN || '1d',
    mongoUri: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/sudu_erp',
  };