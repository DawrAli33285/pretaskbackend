require('dotenv').config({ quiet: true });
const dns = require('dns');
dns.setServers(['8.8.8.8', '1.1.1.1']); 
const express = require('express');

const cors = require('cors');

const { connectDB } = require('./models');
const { port } = require('./utils/config');
const authMiddleware = require('./middlewares/auth');
const { notFound, errorHandler } = require('./middlewares/errorHandler');
const authRoutes = require('./routes/authRoutes');
const orderRoutes = require('./routes/orderRoutes');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

// Public
app.use('/api/auth', authRoutes);

// Protected: every /api/orders route requires a valid JWT
app.use('/api/orders', authMiddleware, orderRoutes);

app.use(notFound);
app.use(errorHandler);

async function start() {
  await connectDB();
  app.listen(port, () => console.log(`Server running on port ${port}`));
}

// Only connect and listen when run directly, so tests can import the app
if (require.main === module) {
  start().catch((err) => {
    console.error('Failed to start server:', err);
    process.exit(1);
  });
}

module.exports = app;


