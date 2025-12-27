const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  // Allow both ObjectId (existing) and custom string ids (e.g., regNumber)
  _id: { type: mongoose.Schema.Types.Mixed, default: () => new mongoose.Types.ObjectId() },
  name: { type: String, trim: true },
  email: { type: String, unique: true, lowercase: true, trim: true },
  username: { type: String, unique: true, sparse: true, trim: true },
  password: String,
  role: { type: String, enum: ['Student', 'Lecturer', 'Admin'] },
  regNumber: { type: String, unique: true, required: true, trim: true },
  phone: { type: String, trim: true },
  profileImage: {
    fileName: String,
    path: String
  },
  themePreference: { type: String, enum: ['light', 'dark'], default: 'light' },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
