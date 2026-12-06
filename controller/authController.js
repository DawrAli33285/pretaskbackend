const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User } = require('../models');
const AppError = require('../utils/AppError');
const { jwtSecret, jwtExpiresIn } = require('../utils/config');

const signToken = (user) =>
  jwt.sign({ id: user.id, email: user.email }, jwtSecret, { expiresIn: jwtExpiresIn });

exports.register = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const existing = await User.findOne({ email });
    if (existing) throw new AppError(409, 'Email is already registered');

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({ email, passwordHash });

    res.status(201).json({ user, token: signToken(user) });
  } catch (err) {
    next(err);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    const valid = user && (await bcrypt.compare(password, user.passwordHash));
    if (!valid) throw new AppError(401, 'Invalid email or password');

    res.json({ user, token: signToken(user) });
  } catch (err) {
    next(err);
  }
};