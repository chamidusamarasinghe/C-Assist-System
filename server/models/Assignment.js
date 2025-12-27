const mongoose = require('mongoose');

const assignmentSchema = new mongoose.Schema({
  course: { type: mongoose.Schema.Types.Mixed, ref: 'Course' },
  title: { type: String, required: true },
  dueDate: Date,
  instructions: String,
  tags: [String],
  status: { type: String, enum: ['Draft', 'Published', 'Submitted'], default: 'Draft' },
  privacy: { type: String, enum: ['Private', 'Public'], default: 'Private' },
  file: String, // file path or URL
  uploadedBy: { type: mongoose.Schema.Types.Mixed, ref: 'User' }, // Lecturer
  submissions: [{
    student: { type: mongoose.Schema.Types.Mixed, ref: 'User' },
    answer: String,
    submittedAt: Date,
    grade: String,
    feedback: String,
    gradedAt: Date
  }],
  allowLate: { type: Boolean, default: false },
  extensionDeadline: Date,
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Assignment', assignmentSchema);