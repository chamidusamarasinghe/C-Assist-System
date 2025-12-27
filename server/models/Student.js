const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.Mixed, ref: 'User', required: true },

  // role/category
  category: { type: String, enum: ['student', 'teacher', 'staff', 'other'], default: 'student' },

  // Fields commonly collected at registration (added here so student doc also contains them)
  fullName: { type: String, trim: true },
  email: { type: String, lowercase: true, trim: true },
  username: { type: String, trim: true },

  // registration-specific fields
  regNumber: {
    type: String,
    required: function() { return this.category === 'student'; },
    unique: true,
    sparse: true
  },
  program: { type: String },

  // batch is required only for students
  batch: {
    type: String,
    required: function() {
      return this.category === 'student';
    }
  },

  // consent and status
  agreeToTerms: {
    type: Boolean,
    required: function() { return this.category === 'student'; },
    default: false
  },
  isVerified: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model('Student', studentSchema);
