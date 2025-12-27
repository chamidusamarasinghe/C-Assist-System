const mongoose = require('mongoose');

const noticeSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  
  // Who created it
  createdBy: { type: mongoose.Schema.Types.Mixed, ref: 'User', required: true },
  createdByRole: { type: String, enum: ['Lecturer', 'Admin'], required: true },
  
  // Department, Semester, Year
  department: { type: String, trim: true },
  semester: { type: String, enum: ['1', '2'] },
  year: { type: String },
  
  // Audience configuration
  audience: {
    type: { type: String, enum: ['All', 'Students', 'Lecturers', 'Custom'], required: true },
    // For custom audience, store specific user IDs
    recipients: [{ type: mongoose.Schema.Types.Mixed, ref: 'User' }]
  },

  // File attachments metadata
  attachments: [{
    originalName: String,
    fileName: String,
    mimeType: String,
    path: String,
    size: Number
  }],
  
  // Dates
  createdAt: { type: Date, default: Date.now },
  expiryDate: { type: Date },
  
  // Publishing
  isPublished: { type: Boolean, default: true },
  
  // Status helper
  status: {
    type: String,
    enum: ['Active', 'Expired', 'Draft'],
    default: 'Active'
  }
}, { timestamps: true });

// Static method to check if notice is expired
noticeSchema.statics.updateExpiredStatuses = async function() {
  const now = new Date();
  await this.updateMany(
    { expiryDate: { $lt: now }, status: { $ne: 'Expired' } },
    { status: 'Expired' }
  );
};

// Check if user can view this notice
noticeSchema.methods.canUserView = function(userId, userRole) {
  if (!userId || !userRole) return false;
  
  const audienceType = this.audience.type;
  
  if (audienceType === 'All') return true;
  if (audienceType === 'Students' && userRole === 'Student') return true;
  if (audienceType === 'Lecturers' && userRole === 'Lecturer') return true;
  if (audienceType === 'Custom') {
    const recipientIds = this.audience.recipients.map(r => 
      r._id ? r._id.toString() : r.toString()
    );
    return recipientIds.includes(userId.toString());
  }
  
  return false;
};

module.exports = mongoose.model('Notice', noticeSchema);
