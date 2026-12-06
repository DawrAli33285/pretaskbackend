const router = require('express').Router();
const { getOrders, createOrder, updateOrderStatus } = require('../controller/orderController');
const { validateCreateOrder, validateStatusUpdate } = require('../middlewares/validators');

router.get('/', getOrders);
router.post('/', validateCreateOrder, createOrder);
router.patch('/:id', validateStatusUpdate, updateOrderStatus);

module.exports = router;

