const mongoose = require('mongoose');
const { calculatePriority } = require('../utils/priority');

const STATUSES = ['Pending', 'In Progress', 'Completed'];

const orderSchema = new mongoose.Schema(
  {
    productName: { type: String, required: true, trim: true, maxlength: 150 },
    quantity: {
      type: Number,
      required: true,
      min: 1,
      validate: { validator: Number.isInteger, message: 'Quantity must be a whole number' },
    },
    status: { type: String, enum: STATUSES, default: 'Pending' },
    // Stored as YYYY-MM-DD: no timezone drift from the date picker, and it sorts correctly
    dueDate: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (doc, ret) => {
        ret.id = ret._id.toString();
        delete ret._id;
        delete ret.__v;
        // Computed on read so it stays fresh as the due date approaches
        ret.priorityScore = calculatePriority(ret);
        return ret;
      },
    },
  }
);

// Indexes support filtering and sorting once there are thousands of orders
orderSchema.index({ status: 1 });
orderSchema.index({ dueDate: 1 });
orderSchema.index({ createdAt: -1 });

const Order = mongoose.model('Order', orderSchema);
Order.STATUSES = STATUSES;

module.exports = Order;