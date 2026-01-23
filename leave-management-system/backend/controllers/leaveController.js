const Leave = require('../models/Leave');
const LeaveBalance = require('../models/LeaveBalance');

exports.applyLeave = async (req, res) => {
  try {
    const { leaveType, startDate, endDate, reason } = req.body;

    // Check if dates are valid
    const start = new Date(startDate);
    const end = new Date(endDate);
    
    if (start >= end) {
      return res.status(400).json({ message: 'End date must be after start date' });
    }

    // Check leave balance
    const leaveBalance = await LeaveBalance.findOne({ user: req.user.id });
    const totalDays = Math.ceil((end - start) / (1000 * 3600 * 24)) + 1;

    if (leaveBalance[leaveType + 'Leave'] < totalDays) {
      return res.status(400).json({ 
        message: `Insufficient ${leaveType} leave balance. Available: ${leaveBalance[leaveType + 'Leave']} days` 
      });
    }

    const leave = new Leave({
      user: req.user.id,
      leaveType,
      startDate: start,
      endDate: end,
      reason
    });

    await leave.save();
    
    // Populate user details in response
    await leave.populate('user', 'name email department position');

    res.status(201).json(leave);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getMyLeaves = async (req, res) => {
  try {
    const leaves = await Leave.find({ user: req.user.id })
      .populate('user', 'name email department position')
      .populate('approvedBy', 'name')
      .sort({ appliedDate: -1 });

    res.json(leaves);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getAllLeaves = async (req, res) => {
  try {
    const leaves = await Leave.find()
      .populate('user', 'name email department position')
      .populate('approvedBy', 'name')
      .sort({ appliedDate: -1 });

    res.json(leaves);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.updateLeaveStatus = async (req, res) => {
  try {
    const { status, rejectionReason } = req.body;
    const leave = await Leave.findById(req.params.id);

    if (!leave) {
      return res.status(404).json({ message: 'Leave not found' });
    }

    leave.status = status;
    leave.approvedBy = req.user.id;
    leave.approvedDate = new Date();

    if (status === 'rejected' && rejectionReason) {
      leave.rejectionReason = rejectionReason;
    }

    // If approved, deduct from leave balance
    if (status === 'approved' && leave.status === 'pending') {
      const leaveBalance = await LeaveBalance.findOne({ user: leave.user });
      const totalDays = Math.ceil((leave.endDate - leave.startDate) / (1000 * 3600 * 24)) + 1;
      
      leaveBalance[leave.leaveType + 'Leave'] -= totalDays;
      await leaveBalance.save();
    }

    await leave.save();
    await leave.populate('user', 'name email department position');
    await leave.populate('approvedBy', 'name');

    res.json(leave);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};