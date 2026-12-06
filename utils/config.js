module.exports = {
    port: process.env.PORT || 5000,
    jwtSecret: process.env.JWT_SECRET || 'dev-only-secret',
    jwtExpiresIn: process.env.JWT_EXPIRES_IN || '1d',
    mongoUri: process.env.MONGO_URI || 'mongodb+srv://mustufabukhari33285_db_user:P01xypXWl362QWgh@cluster0.tgfekgc.mongodb.net/',
  };