const express = require('express');
const { applyLeave, getMyLeaves, getAllLeaves, updateLeaveStatus } = require('../controllers/leaveController');
const auth = require('../middleware/auth');

const router = express.Router();

router.post('/apply', auth, applyLeave);
router.get('/my-leaves', auth, getMyLeaves);
router.get('/all', auth, getAllLeaves);
router.put('/:id/status', auth, updateLeaveStatus);

module.exports = router;