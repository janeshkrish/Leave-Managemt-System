const mongoose = require('mongoose');

const leaveBalanceSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  casualLeave: {
    type: Number,
    default: 12
  },
  medicalLeave: {
    type: Number,
    default: 15
  },
  annualLeave: {
    type: Number,
    default: 21
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('LeaveBalance', leaveBalanceSchema);