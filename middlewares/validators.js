const AppError = require('../utils/AppError');
const { STATUSES } = require('../models/Order');

function isValidDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}

function fail(next, errors) {
  next(new AppError(400, 'Validation failed', errors));
}

exports.validateCreateOrder = (req, res, next) => {
  const { productName, quantity, dueDate } = req.body || {};
  const errors = [];

  if (typeof productName !== 'string' || !productName.trim()) {
    errors.push({ field: 'productName', message: 'Product name is required' });
  } else if (productName.trim().length > 150) {
    errors.push({ field: 'productName', message: 'Product name must be 150 characters or less' });
  }

  const q = Number(quantity);
  if (quantity === '' || quantity === null || quantity === undefined || !Number.isInteger(q) || q <= 0) {
    errors.push({ field: 'quantity', message: 'Quantity must be a positive whole number' });
  }

  if (!isValidDate(dueDate)) {
    errors.push({ field: 'dueDate', message: 'Due date must be a valid date in YYYY-MM-DD format' });
  }

  if (errors.length) return fail(next, errors);

  req.body = { productName: productName.trim(), quantity: q, dueDate };
  next();
};

exports.validateStatusUpdate = (req, res, next) => {
  const errors = [];

  if (!/^[a-f\d]{24}$/i.test(req.params.id)) {
    errors.push({ field: 'id', message: 'Order ID must be a valid ObjectId' });
  }

  const { status } = req.body || {};
  if (!STATUSES.includes(status)) {
    errors.push({ field: 'status', message: `Status must be one of: ${STATUSES.join(', ')}` });
  }

  if (errors.length) return fail(next, errors);
  next();
};

exports.validateCredentials = (req, res, next) => {
  const { email, password } = req.body || {};
  const errors = [];

  if (typeof email !== 'string' || !/^\S+@\S+\.\S+$/.test(email)) {
    errors.push({ field: 'email', message: 'A valid email is required' });
  }
  if (typeof password !== 'string' || password.length < 6) {
    errors.push({ field: 'password', message: 'Password must be at least 6 characters' });
  }

  if (errors.length) return fail(next, errors);
  req.body = { email: email.trim().toLowerCase(), password };
  next();
};
