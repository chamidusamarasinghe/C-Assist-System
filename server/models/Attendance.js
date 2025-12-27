const mongoose = require('mongoose');
const attendanceSchema = new mongoose.Schema({
  course: mongoose.Schema.Types.Mixed,
  date: Date,
  students: [{
    student: { type: mongoose.Schema.Types.Mixed, ref: 'User' },
    status: String,
    remark: String
  }],
  markedBy: { type: mongoose.Schema.Types.Mixed, ref: 'User' }, // Lecturer
  draft: { type: Boolean, default: false }
});
module.exports = mongoose.model('Attendance', attendanceSchema);