const mongoose = require('mongoose');

const lecturerSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.Mixed, ref: 'User', required: true },
  regNumber: { type: String },
  department: { type: String },
  office: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Lecturer', lecturerSchema);
