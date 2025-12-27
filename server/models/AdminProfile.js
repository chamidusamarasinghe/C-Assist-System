const mongoose = require('mongoose');

const adminSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.Mixed, ref: 'User', required: true },
  employeeId: { type: String },
  department: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('AdminProfile', adminSchema);
