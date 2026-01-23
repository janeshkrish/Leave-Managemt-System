const LeaveBalance = require('../models/LeaveBalance');

exports.getLeaveBalance = async (req, res) => {
  try {
    const leaveBalance = await LeaveBalance.findOne({ user: req.user.id })
      .populate('user', 'name email department position');

    if (!leaveBalance) {
      return res.status(404).json({ message: 'Leave balance not found' });
    }

    res.json(leaveBalance);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};