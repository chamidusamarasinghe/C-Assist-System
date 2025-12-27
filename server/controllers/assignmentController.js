const Assignment = require('../models/Assignment');

exports.createAssignment = async (req, res) => {
  try {
    // Defensive checks & diagnostics for easier debugging of 500 errors
    console.log('createAssignment called, req.user:', req.user ? { id: req.user._id, role: req.user.role } : null);
    console.log('createAssignment req.file:', req.file ? { originalname: req.file.originalname, filename: req.file.filename } : null);
    console.log('createAssignment req.body keys:', Object.keys(req.body));

    if (!req.user) return res.status(401).json({ message: 'Unauthorized' });

    let filePath = '';
    if (req.file) filePath = '/uploads/' + req.file.filename;

    let tags = req.body.tags || [];
    if (typeof tags === 'string') {
      tags = tags.split(',').map(t => t.trim()).filter(Boolean);
    }
    // Normalize potentially empty string fields to undefined so Mongoose doesn't try to cast empty strings
    const courseVal = req.body.course && req.body.course !== '' ? req.body.course : undefined;
    const dueDateVal = req.body.dueDate && req.body.dueDate !== '' ? req.body.dueDate : undefined;

    // Default: publish immediately so students see it
    const statusVal = req.body.status ? req.body.status : 'Published';

    const assignment = new Assignment({
      course: courseVal,
      title: req.body.title,
      dueDate: dueDateVal,
      instructions: req.body.instructions,
      tags,
      status: statusVal,
      privacy: req.body.privacy || 'Public',
      file: filePath,
      uploadedBy: req.user._id
    });

    console.log('Assignment created:', { id: assignment._id, title: assignment.title, course: assignment.course, status: assignment.status, privacy: assignment.privacy });
    await assignment.save();
    res.status(201).json(assignment);
  } catch (err) {
    console.error('createAssignment error:', err && err.stack ? err.stack : err);
    // Include the error message to make local debugging easier (avoid exposing stack in production)
    res.status(500).json({ message: 'Server error', error: err.message || err });
  }
};

exports.editAssignment = async (req, res) => {
  try {
    let filePath = '';
    if (req.file) filePath = '/uploads/' + req.file.filename;
    // Normalize empty strings
    const update = { ...req.body };
    if (update.course === '') delete update.course;
    if (update.dueDate === '') delete update.dueDate;
    if (filePath) update.file = filePath;
    update.updatedAt = new Date();

    // If dueDate provided, convert to Date
    if (update.dueDate) update.dueDate = new Date(update.dueDate);

    const assignment = await Assignment.findByIdAndUpdate(req.params.id, update, { new: true }).populate('uploadedBy', 'name email').populate('course', 'title code');
    res.json(assignment);
  } catch (err) {
    console.error('editAssignment error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.deleteAssignment = async (req, res) => {
  try {
    await Assignment.findByIdAndDelete(req.params.id);
    res.json({ message: 'Assignment deleted' });
  } catch (err) {
    console.error('deleteAssignment error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.saveDraft = async (req, res) => {
  try {
    const assignment = new Assignment({ ...req.body, status: 'Draft', uploadedBy: req.user._id });
    await assignment.save();
    res.json(assignment);
  } catch (err) {
    console.error('saveDraft error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.previewAssignment = async (req, res) => {
  try {
    const assignment = await Assignment.findById(req.params.id)
      .populate('uploadedBy', 'name email')
      .populate('course', 'title code')
      .populate('submissions.student', 'name email');
    if (!assignment) return res.status(404).json({ message: 'Not found' });
    res.json(assignment);
  } catch (err) {
    console.error('previewAssignment error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getAssignmentStats = async (req, res) => {
  try {
    const assignments = await Assignment.find({ uploadedBy: req.user._id });

    const drafts = assignments.filter(a => a.status === 'Draft').length;
    const submitted = assignments.filter(a => a.status === 'Submitted').length;
    const pending = assignments.filter(a => a.status !== 'Submitted').length;

    const submissionRate = assignments.length
      ? Math.round((submitted / assignments.length) * 100)
      : 0;

    res.json({ pending, drafts, submitted, submissionRate });
  } catch (err) {
    console.error('Error fetching assignment stats:', err);
    res.status(500).json({ message: 'Server error while fetching stats' });
  }
};

// Student submits an assignment (answer text or file upload handled in route)
exports.submitAssignment = async (req, res) => {
  try {
    const assignment = await Assignment.findById(req.params.id);
    if (!assignment) return res.status(404).json({ message: 'Assignment not found' });
    // check due date and late submission rules
    const now = new Date();
    let allowed = true;
    if (assignment.dueDate) {
      const due = new Date(assignment.dueDate);
      if (now > due) {
        // after due date: allow only if assignment.allowLate or extensionDeadline in future or user is Admin
        if (assignment.allowLate) allowed = true;
        else if (assignment.extensionDeadline && new Date(assignment.extensionDeadline) > now) allowed = true;
        else if (req.user.role === 'Admin') allowed = true;
        else allowed = false;
      }
    }
    if (!allowed) return res.status(403).json({ message: 'Submission closed (past due date)' });

    let answer = req.body.answer || '';
    if (req.file) {
      answer = '/uploads/' + req.file.filename;
      console.log('File uploaded:', { filename: req.file.filename, path: answer, originalname: req.file.originalname });
    }

    if (!answer) {
      return res.status(400).json({ message: 'Please provide either a file or text answer' });
    }

    assignment.submissions = assignment.submissions || [];
    
    // Check if student already submitted and update instead of adding duplicate
    const existingSubmissionIndex = assignment.submissions.findIndex(s => String(s.student) === String(req.user._id));
    
    if (existingSubmissionIndex >= 0) {
      // Update existing submission
      assignment.submissions[existingSubmissionIndex].answer = answer;
      assignment.submissions[existingSubmissionIndex].submittedAt = new Date();
      console.log('Updated existing submission');
    } else {
      // Add new submission
      assignment.submissions.push({ student: req.user._id, answer, submittedAt: new Date() });
      console.log('Added new submission');
    }
    
    assignment.status = 'Submitted';
    await assignment.save();

    console.log('Submission saved:', { assignmentId: assignment._id, studentId: req.user._id, answer, totalSubmissions: assignment.submissions.length });

    res.json({ message: 'Submission saved', assignment });
  } catch (err) {
    console.error('submitAssignment error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get assignments (for user) - returns all or filtered by course
exports.getAssignments = async (req, res) => {
  try {
    const filter = {};
    // course filter from query param
    if (req.query.course) filter.course = req.query.course;

    // if student, only return published assignments for courses they are enrolled in
    if (req.user && req.user.role === 'Student') {
      const Course = require('../models/Course');
      const courses = await Course.find({ students: req.user._id }).select('_id');
      const courseIds = courses.map(c => c._id);
      
      // Student sees assignments that:
      // 1. Are for their enrolled courses AND published/public
      // 2. OR are public (visible to all students)
      filter.$or = [
        { course: { $in: courseIds }, status: { $ne: 'Draft' } },
        { privacy: 'Public', status: { $ne: 'Draft' } }
      ];
      
      console.log('getAssignments for student', req.user._id, 'enrolled in courses:', courseIds, 'filter:', JSON.stringify(filter));
    } else if (req.user && req.user.role === 'Lecturer') {
      // lecturer: show assignments they uploaded
      filter.uploadedBy = req.user._id;
      console.log('getAssignments for lecturer', req.user._id);
    }

    const assignments = await Assignment.find(filter).populate('uploadedBy', 'name email').populate('course', 'title code');
    console.log('getAssignments returning', assignments.length, 'assignments');
    res.json(assignments);
  } catch (err) {
    console.error('getAssignments error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

// Allow admin/lecturer to set extension or allowLate flag
exports.setExtension = async (req, res) => {
  try {
    const id = req.params.id;
    const { allowLate, extensionDeadline } = req.body;
    const update = {};
    if (typeof allowLate !== 'undefined') update.allowLate = allowLate;
    if (extensionDeadline) update.extensionDeadline = new Date(extensionDeadline);
    const assignment = await Assignment.findByIdAndUpdate(id, update, { new: true });
    if (!assignment) return res.status(404).json({ message: 'Assignment not found' });
    res.json(assignment);
  } catch (err) {
    console.error('setExtension error', err);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get upcoming assignments for calendar (next N days)
exports.getUpcoming = async (req, res) => {
  try {
    const days = parseInt(req.query.days, 10) || 30;
    const from = new Date();
    const to = new Date();
    to.setDate(to.getDate() + days);

    const filter = { dueDate: { $gte: from, $lte: to } };
    if (req.user && req.user.role === 'Student') {
      const Course = require('../models/Course');
      const courses = await Course.find({ students: req.user._id }).select('_id');
      const courseIds = courses.map(c => c._id);
      filter.course = { $in: courseIds };
    }
    const assignments = await Assignment.find(filter).populate('course', 'title code');
    res.json(assignments);
  } catch (err) {
    console.error('getUpcoming error', err);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get overdue assignments (to notify)
exports.getOverdue = async (req, res) => {
  try {
    const now = new Date();
    const filter = { dueDate: { $lt: now } };
    if (req.user && req.user.role === 'Student') {
      const Course = require('../models/Course');
      const courses = await Course.find({ students: req.user._id }).select('_id');
      const courseIds = courses.map(c => c._id);
      filter.course = { $in: courseIds };
    }
    const assignments = await Assignment.find(filter).populate('course', 'title code');
    res.json(assignments);
  } catch (err) {
    console.error('getOverdue error', err);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get assignments that the logged-in student has submitted
exports.getSubmittedAssignments = async (req, res) => {
  try {
    const studentId = req.user._id;
    // find assignments where submissions array contains this student
    const assignments = await Assignment.find({ 'submissions.student': studentId }).populate('course', 'title code').populate('uploadedBy', 'name email');

    console.log('getSubmittedAssignments for student:', studentId, 'found', assignments.length, 'assignments');

    // map to a simple summary for frontend
    const result = assignments.map(a => {
      const submission = (a.submissions || []).find(s => String(s.student) === String(studentId));
      const summary = {
        assignmentId: a._id,
        course: a.course ? a.course.title : '',
        title: a.title,
        submittedAt: submission ? submission.submittedAt : null,
        answer: submission ? submission.answer : null,
        grade: submission && submission.grade ? submission.grade : null,
        feedback: submission && submission.feedback ? submission.feedback : null
      };
      console.log('Submission summary:', summary);
      return summary;
    });

    res.json(result);
  } catch (err) {
    console.error('getSubmittedAssignments error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  createAssignment: exports.createAssignment,
  editAssignment: exports.editAssignment,
  deleteAssignment: exports.deleteAssignment,
  saveDraft: exports.saveDraft,
  previewAssignment: exports.previewAssignment,
  getAssignmentStats: exports.getAssignmentStats,
  submitAssignment: exports.submitAssignment,
  getAssignments: exports.getAssignments
};

// Download assignment file
exports.downloadAssignmentFile = async (req, res) => {
  try {
    const { id } = req.params;
    const inline = req.query.inline === 'true'; // Check if inline viewing requested
    const assignment = await Assignment.findById(id);
    if (!assignment) {
      return res.status(404).json({ message: 'Assignment not found' });
    }
    if (!assignment.file) {
      return res.status(404).json({ message: 'No file attached to this assignment' });
    }
    
    // Extract filename from path (remove /uploads/ prefix if present)
    const filename = assignment.file.includes('/uploads/') 
      ? assignment.file.split('/uploads/')[1] 
      : assignment.file;
    const filepath = require('path').join(__dirname, '../uploads', filename);
    
    console.log('downloadAssignmentFile:', { id, file: assignment.file, filename, filepath, inline });
    
    // Check if file exists before trying to download
    const fs = require('fs');
    if (!fs.existsSync(filepath)) {
      console.error('File does not exist:', filepath);
      return res.status(404).json({ message: 'File not found on server' });
    }
    
    if (inline) {
      // For inline viewing, use sendFile with inline disposition
      const path = require('path');
      const ext = path.extname(filename).toLowerCase();
      
      // Set Content-Type based on file extension
      const contentTypes = {
        '.pdf': 'application/pdf',
        '.doc': 'application/msword',
        '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        '.txt': 'text/plain',
        '.jpg': 'image/jpeg',
        '.jpeg': 'image/jpeg',
        '.png': 'image/png'
      };
      
      const contentType = contentTypes[ext] || 'application/octet-stream';
      res.setHeader('Content-Type', contentType);
      res.setHeader('Content-Disposition', `inline; filename="${filename}"`);
      res.sendFile(filepath);
    } else {
      // For download, use res.download() which sets attachment disposition
      res.download(filepath, filename, (err) => {
        if (err) {
          console.error('Download error:', err);
        }
      });
    }
  } catch (err) {
    console.error('downloadAssignmentFile error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

// Grade/feedback a student submission
exports.gradeSubmission = async (req, res) => {
  try {
    const { assignmentId, studentId } = req.params;
    const { grade, feedback } = req.body;

    const assignment = await Assignment.findById(assignmentId);
    if (!assignment) return res.status(404).json({ message: 'Assignment not found' });

    // Find the submission for this student
    const submission = assignment.submissions.find(s => String(s.student) === String(studentId));
    if (!submission) return res.status(404).json({ message: 'Submission not found' });

    submission.grade = grade || null;
    submission.feedback = feedback || null;
    submission.gradedAt = new Date();

    await assignment.save();
    const updated = await Assignment.findById(assignmentId).populate('submissions.student', 'name email');
    res.json(updated);
  } catch (err) {
    console.error('gradeSubmission error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

// Download student submission file
exports.downloadSubmissionFile = async (req, res) => {
  try {
    const { assignmentId, studentId } = req.params;
    const inline = req.query.inline === 'true'; // Check if inline viewing requested
    const assignment = await Assignment.findById(assignmentId);
    
    if (!assignment) {
      return res.status(404).json({ message: 'Assignment not found' });
    }
    
    const submission = assignment.submissions.find(s => String(s.student) === String(studentId));
    if (!submission || !submission.answer) {
      return res.status(404).json({ message: 'Submission not found or no file attached' });
    }
    
    // Check if answer is a file path (starts with /uploads/)
    if (!submission.answer.startsWith('/uploads/')) {
      return res.status(400).json({ message: 'Submission is not a file' });
    }
    
    const filename = submission.answer.split('/uploads/')[1];
    const filepath = require('path').join(__dirname, '../uploads', filename);
    
    console.log('downloadSubmissionFile:', { assignmentId, studentId, filename, filepath, inline });
    
    const fs = require('fs');
    if (!fs.existsSync(filepath)) {
      console.error('Submission file does not exist:', filepath);
      return res.status(404).json({ message: 'File not found on server' });
    }
    
    if (inline) {
      // For inline viewing, use sendFile with inline disposition
      const path = require('path');
      const ext = path.extname(filename).toLowerCase();
      
      // Set Content-Type based on file extension
      const contentTypes = {
        '.pdf': 'application/pdf',
        '.doc': 'application/msword',
        '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        '.txt': 'text/plain',
        '.jpg': 'image/jpeg',
        '.jpeg': 'image/jpeg',
        '.png': 'image/png'
      };
      
      const contentType = contentTypes[ext] || 'application/octet-stream';
      res.setHeader('Content-Type', contentType);
      res.setHeader('Content-Disposition', `inline; filename="${filename}"`);
      res.sendFile(filepath);
    } else {
      // For download, use res.download() which sets attachment disposition
      res.download(filepath, filename, (err) => {
        if (err) {
          console.error('Download error:', err);
        }
      });
    }
  } catch (err) {
    console.error('downloadSubmissionFile error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

// additional exports
module.exports.setExtension = exports.setExtension;
module.exports.getUpcoming = exports.getUpcoming;
module.exports.getOverdue = exports.getOverdue;
module.exports.getSubmittedAssignments = exports.getSubmittedAssignments;
module.exports.downloadAssignmentFile = exports.downloadAssignmentFile;
module.exports.downloadSubmissionFile = exports.downloadSubmissionFile;
module.exports.gradeSubmission = exports.gradeSubmission;
