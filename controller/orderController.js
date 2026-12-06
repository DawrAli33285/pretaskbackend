const { Order } = require('../models');
const AppError = require('../utils/AppError');

// GET /api/orders?page=1&limit=20&status=Pending
exports.getOrders = async (req, res, next) => {
  try {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 20, 1), 100);
    const where = {};

    if (req.query.status) {
      if (!Order.STATUSES.includes(req.query.status)) {
        throw new AppError(400, `Status filter must be one of: ${Order.STATUSES.join(', ')}`);
      }
      where.status = req.query.status;
    }

    const [rows, count] = await Promise.all([
      Order.find(where)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      Order.countDocuments(where),
    ]);

    res.json({
      data: rows,
      meta: { total: count, page, limit, totalPages: Math.ceil(count / limit) },
    });
  } catch (err) {
    next(err);
  }
};

// POST /api/orders
exports.createOrder = async (req, res, next) => {
  try {
    const { productName, quantity, dueDate } = req.body;
    const order = await Order.create({ productName, quantity, dueDate });
    res.status(201).json(order);
  } catch (err) {
    next(err);
  }
};

// PATCH /api/orders/:id  { status }
exports.updateOrderStatus = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) throw new AppError(404, 'Order not found');

    order.status = req.body.status;
    await order.save();

    res.json(order);
  } catch (err) {
    next(err);
  }
};

