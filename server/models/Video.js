const mongoose = require('mongoose');

const videoSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, default: '' },
  filename: { type: String, required: true },
  fileUrl: { type: String, required: true },
  mimeType: { type: String },
  size: { type: Number },
  uploader: { type: mongoose.Schema.Types.Mixed, ref: 'User', required: true },
  courses: [{ type: mongoose.Schema.Types.Mixed, ref: 'Course' }],
  category: { type: String },
  tags: [{ type: String }],
  visibility: { type: String, enum: ['Public', 'Institution Only', 'Private'], default: 'Institution Only' },
}, { timestamps: true });

videoSchema.set('toJSON', {
  transform(doc, ret) {
    ret.id = ret._id;
    delete ret._id;
    delete ret.__v;
    return ret;
  }
});

module.exports = mongoose.model('Video', videoSchema);
