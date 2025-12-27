const Notice = require('../models/Notice');
const User = require('../models/User');
const path = require('path');
const fs = require('fs');

// Create notice (Lecturer & Admin)
exports.createNotice = async (req, res) => {
  try {
    const { title, description, audienceType, expiryDate, department, semester, year } = req.body;
    // recipients may come as JSON string from multipart/form-data
    let recipients = req.body.recipients;
    if (typeof recipients === 'string') {
      try {
        recipients = JSON.parse(recipients);
      } catch (e) {
        recipients = [];
      }
    }
    
    if (!title || !description) {
      return res.status(400).json({ message: 'Title and description are required' });
    }

    // Build attachments from uploaded files
    const attachments = [];
    if (req.files && Array.isArray(req.files)) {
      req.files.forEach(file => {
        attachments.push({
          originalName: file.originalname,
          fileName: file.filename,
          mimeType: file.mimetype,
          path: `/uploads/notices/${file.filename}`,
          size: file.size
        });
      });
    }

    const notice = new Notice({
      title,
      description,
      createdBy: req.user._id,
      createdByRole: req.user.role,
      department: department || null,
      semester: semester || null,
      year: year || null,
      audience: {
        type: audienceType || 'All',
        recipients: recipients || []
      },
      attachments,
      expiryDate: expiryDate ? new Date(expiryDate) : null,
      isPublished: true,
      status: 'Active'
    });

    await notice.save();
    
    const populated = await Notice.findById(notice._id).populate('createdBy', 'name email');
    console.log('Notice created:', notice._id);
    res.status(201).json({
      message: 'Notice created successfully',
      notice: populated
    });
  } catch (err) {
    console.error('Create notice error:', err);
    res.status(500).json({ message: 'Server error creating notice' });
  }
};

// Get all notices for current user based on role
exports.getMyNotices = async (req, res) => {
  try {
    const userId = req.user._id;
    const userRole = req.user.role;

    // Update expired notices first
    await Notice.updateExpiredStatuses();

    let query;
    
    if (userRole === 'Admin') {
      // Admin sees all notices
      query = Notice.find({ isPublished: true });
    } else if (userRole === 'Lecturer') {
      // Lecturer sees notices for lecturers + custom ones targeting them + ones they created
      query = Notice.find({
        isPublished: true,
        $or: [
          { 'audience.type': 'All' },
          { 'audience.type': 'Lecturers' },
          { 'audience.type': 'Custom', 'audience.recipients': userId },
          { createdBy: userId }
        ]
      });
    } else if (userRole === 'Student') {
      // Student sees notices for students + custom ones targeting them
      query = Notice.find({
        isPublished: true,
        $or: [
          { 'audience.type': 'All' },
          { 'audience.type': 'Students' },
          { 'audience.type': 'Custom', 'audience.recipients': userId }
        ]
      });
    }

    const notices = await query
      .populate('createdBy', 'name email username')
      .sort({ createdAt: -1 })
      .lean();

    res.json({
      notices: notices || []
    });
  } catch (err) {
    console.error('Get notices error:', err);
    res.status(500).json({ message: 'Server error fetching notices' });
  }
};

// Get notice by ID
exports.getNoticeById = async (req, res) => {
  try {
    const { id } = req.params;
    const notice = await Notice.findById(id)
      .populate('createdBy', 'name email username')
      .populate('audience.recipients', 'name email username regNumber');

    if (!notice) {
      return res.status(404).json({ message: 'Notice not found' });
    }

    // Check if user can view
    if (!notice.canUserView(req.user._id, req.user.role)) {
      return res.status(403).json({ message: 'You do not have permission to view this notice' });
    }

    res.json(notice);
  } catch (err) {
    console.error('Get notice error:', err);
    res.status(500).json({ message: 'Server error fetching notice' });
  }
};

// Update notice (only by creator or admin)
exports.updateNotice = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, audienceType, expiryDate, department, semester, year } = req.body;
    let recipients = req.body.recipients;
    if (typeof recipients === 'string') {
      try {
        recipients = JSON.parse(recipients);
      } catch (e) {
        recipients = undefined;
      }
    }

    const notice = await Notice.findById(id);
    if (!notice) {
      return res.status(404).json({ message: 'Notice not found' });
    }

    // Only creator or admin can update
    if (notice.createdBy.toString() !== req.user._id.toString() && req.user.role !== 'Admin') {
      return res.status(403).json({ message: 'You do not have permission to update this notice' });
    }

    if (title) notice.title = title;
    if (description) notice.description = description;
    if (audienceType) notice.audience.type = audienceType;
    if (recipients) notice.audience.recipients = recipients;
    if (expiryDate) notice.expiryDate = new Date(expiryDate);
    if (department !== undefined) notice.department = department;
    if (semester !== undefined) notice.semester = semester;
    if (year !== undefined) notice.year = year;

    // Update status if expiry date changed
    if (expiryDate) {
      const now = new Date();
      const expiry = new Date(expiryDate);
      notice.status = expiry < now ? 'Expired' : 'Active';
    }

    if (req.files && req.files.length) {
      const newAttachments = req.files.map(file => ({
        originalName: file.originalname,
        fileName: file.filename,
        mimeType: file.mimetype,
        path: `/uploads/notices/${file.filename}`,
        size: file.size
      }));
      notice.attachments = [...(notice.attachments || []), ...newAttachments];
    }

    await notice.save();
    
    res.json({
      message: 'Notice updated successfully',
      notice
    });
  } catch (err) {
    console.error('Update notice error:', err);
    res.status(500).json({ message: 'Server error updating notice' });
  }
};

// Delete notice (only by creator or admin)
exports.deleteNotice = async (req, res) => {
  try {
    const { id } = req.params;
    const notice = await Notice.findById(id);

    if (!notice) {
      return res.status(404).json({ message: 'Notice not found' });
    }

    // Only creator or admin can delete
    if (notice.createdBy.toString() !== req.user._id.toString() && req.user.role !== 'Admin') {
      return res.status(403).json({ message: 'You do not have permission to delete this notice' });
    }

    await Notice.findByIdAndDelete(id);
    
    res.json({ message: 'Notice deleted successfully' });
  } catch (err) {
    console.error('Delete notice error:', err);
    res.status(500).json({ message: 'Server error deleting notice' });
  }
};

// Get users for recipient selection (for custom audience)
exports.getUsersForNotice = async (req, res) => {
  try {
    const { role } = req.query; // 'Student', 'Lecturer', or 'All'

    let query = { role: { $in: [] } };
    
    if (role === 'Student') {
      query.role = 'Student';
    } else if (role === 'Lecturer') {
      query.role = 'Lecturer';
    } else {
      query.role = { $in: ['Student', 'Lecturer'] };
    }

    const users = await User.find(query)
      .select('_id name email username regNumber role')
      .limit(100)
      .lean();

    res.json(users);
  } catch (err) {
    console.error('Get users error:', err);
    res.status(500).json({ message: 'Server error fetching users' });
  }
};

// Get all notices (Admin only)
exports.getAllNotices = async (req, res) => {
  try {
    // Update expired notices first
    await Notice.updateExpiredStatuses();

    const notices = await Notice.find({ isPublished: true })
      .populate('createdBy', 'name email role')
      .sort({ createdAt: -1 })
      .lean();

    res.json(notices || []);
  } catch (err) {
    console.error('Get all notices error:', err);
    res.status(500).json({ message: 'Server error fetching notices' });
  }
};

// Download notice attachment
exports.downloadAttachment = async (req, res) => {
  try {
    const { noticeId, fileName } = req.params;
    
    const notice = await Notice.findById(noticeId);
    if (!notice) {
      return res.status(404).json({ message: 'Notice not found' });
    }

    const attachment = notice.attachments.find(att => att.fileName === fileName);
    if (!attachment) {
      return res.status(404).json({ message: 'Attachment not found' });
    }

    // Try new location first (uploads/notices/)
    let filePath = path.join(__dirname, '..', 'uploads', 'notices', attachment.fileName);
    
    // Fallback to old location (uploads/) for legacy files
    if (!fs.existsSync(filePath)) {
      filePath = path.join(__dirname, '..', 'uploads', attachment.fileName);
    }
    
    if (!fs.existsSync(filePath)) {
      console.error('File not found at either location:', {
        fileName: attachment.fileName,
        newPath: path.join(__dirname, '..', 'uploads', 'notices', attachment.fileName),
        oldPath: path.join(__dirname, '..', 'uploads', attachment.fileName)
      });
      return res.status(404).json({ message: 'File not found on server' });
    }

    console.log('Downloading file:', filePath);
    res.download(filePath, attachment.originalName);
  } catch (err) {
    console.error('Download attachment error:', err);
    res.status(500).json({ message: 'Server error downloading file' });
  }
};

