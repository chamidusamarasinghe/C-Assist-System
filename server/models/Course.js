const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  code: { type: String, required: true, trim: true, unique: true },
  schedule: { type: String, default: '' },
  // semester field (e.g. 'Semester 1', '2024/2025')
  semester: { type: String, default: '' },
  // sessions: explicit lecture dates and times for calendar integration
  sessions: [
    {
      date: Date,
      startTime: String,
      endTime: String
    }
  ],
  progress: { type: Number, default: 0, min: 0, max: 100 },
  lecturer: { type: mongoose.Schema.Types.Mixed, ref: 'User', required: true },
  students: [{ type: mongoose.Schema.Types.Mixed, ref: 'User' }]
}, { timestamps: true });

// Static helper to create a course and automatically set the creator as lecturer:
// Usage in your route/controller: await Course.createBy(req.user._id, req.body);
courseSchema.statics.createBy = function (creatorId, courseData) {
  const data = Object.assign({}, courseData, { lecturer: creatorId });
  return this.create(data);
};

// Instance helper to check if a given user is the lecturer of this course
courseSchema.methods.isLecturer = function (userId) {
  if (!userId) return false;
  return this.lecturer && this.lecturer.toString() === userId.toString();
};

courseSchema.set('toJSON', {
  transform(doc, ret) {
    ret.id = ret._id;
    delete ret._id;
    delete ret.__v;
    return ret;
  }
});

module.exports = mongoose.model('Course', courseSchema);
