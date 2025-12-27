const mongoose = require('mongoose');

const BlogSchema = new mongoose.Schema({
  title: { type: String, required: true },
  body: { type: String, default: '' },
  author: { type: mongoose.Schema.Types.Mixed, ref: 'User', required: true },
  courses: [{ type: mongoose.Schema.Types.Mixed, ref: 'Course' }],
  status: { type: String, enum: ['Draft', 'Published'], default: 'Draft' },
  visibility: { type: String, enum: ['Public', 'Private'], default: 'Private' },
  category: { type: String, default: '' },
  tags: [String],
  attachment: {
    filename: String,
    fileUrl: String,
    mimeType: String,
    size: Number,
  },
}, { timestamps: true });

module.exports = mongoose.model('Blog', BlogSchema);
