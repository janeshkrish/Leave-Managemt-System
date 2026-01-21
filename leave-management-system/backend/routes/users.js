const express = require('express');
const { getLeaveBalance } = require('../controllers/userController');
const auth = require('../middleware/auth');

const router = express.Router();

router.get('/leave-balance', auth, getLeaveBalance);

module.exports = router;