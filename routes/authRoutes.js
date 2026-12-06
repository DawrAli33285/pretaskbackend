const router = require('express').Router();
const { register, login } = require('../controller/authController');
const { validateCredentials } = require('../middlewares/validators');

router.post('/register', validateCredentials, register);
router.post('/login', validateCredentials, login);

module.exports = router;
