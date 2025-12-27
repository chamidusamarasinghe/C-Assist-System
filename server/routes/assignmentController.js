const Assignment = require('../models/Assignment');

exports.createAssignment = async (req, res) => {
  try {
    let filePath = '';
    if (req.file) filePath = '/uploads/' + req.file.filename;

    let tags = req.body.tags || [];
    if (typeof tags === 'string') {
      tags = tags.split(',').map(t => t.trim()).filter(Boolean);
    }

    const assignment = new Assignment({
      course: req.body.course,
      title: req.body.title,
      dueDate: req.body.dueDate,
      instructions: req.body.instructions,
      tags,
      status: req.body.status || 'Draft',
      privacy: req.body.privacy || 'Private',
      file: filePath,
      uploadedBy: req.user._id
    });

    await assignment.save();
    res.status(201).json(assignment);
  } catch (err) {
    console.error('createAssignment error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.editAssignment = async (req, res) => {
  try {
    let filePath;
    if (req.file) filePath = '/uploads/' + req.file.filename;

    const update = { ...req.body };
    if (filePath) update.file = filePath;
    update.updatedAt = new Date();

    const assignment = await Assignment.findById(req.params.id);
    if (!assignment) return res.status(404).json({ message: 'Not found' });
    // ensure only uploader can edit (extra safety)
    if (assignment.uploadedBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    const updated = await Assignment.findByIdAndUpdate(req.params.id, update, { new: true });
    res.json(updated);
  } catch (err) {
    console.error('editAssignment error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.deleteAssignment = async (req, res) => {
  try {
    const assignment = await Assignment.findById(req.params.id);
    if (!assignment) return res.status(404).json({ message: 'Not found' });
    if (assignment.uploadedBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Forbidden' });
    }
    await Assignment.findByIdAndDelete(req.params.id);
    res.json({ message: 'Assignment deleted' });
  } catch (err) {
    console.error('deleteAssignment error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.saveDraft = async (req, res) => {
  try {
    const data = {
      course: req.body.course || '',
      title: req.body.title || '',
      dueDate: req.body.dueDate || '',
      instructions: req.body.instructions || '',
      tags: Array.isArray(req.body.tags) ? req.body.tags : (req.body.tags ? req.body.tags.split(',').map(t => t.trim()) : []),
      status: 'Draft',
      uploadedBy: req.user._id
    };
    const assignment = new Assignment(data);
    await assignment.save();
    res.status(201).json(assignment);
  } catch (err) {
    console.error('saveDraft error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.previewAssignment = async (req, res) => {
  try {
    const assignment = await Assignment.findById(req.params.id).populate('uploadedBy', 'name email');
    if (!assignment) return res.status(404).json({ message: 'Not found' });
    res.json(assignment);
  } catch (err) {
    console.error('previewAssignment error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.submitAssignment = async (req, res) => {
  try {
    const assignment = await Assignment.findById(req.params.id);
    if (!assignment) return res.status(404).json({ message: 'Not found' });

    assignment.submissions.push({
      student: req.user._id,
      answer: req.body.answer || '',
      submittedAt: new Date()
    });
    await assignment.save();
    res.json({ message: 'Submitted' });
  } catch (err) {
    console.error('submitAssignment error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getAssignments = async (req, res) => {
  try {
    let assignments;
    if (req.user.role === 'Lecturer') {
      assignments = await Assignment.find({ uploadedBy: req.user._id }).sort({ createdAt: -1 });
    } else if (req.user.role === 'Student') {
      assignments = await Assignment.find({
        $or: [{ privacy: 'Public' }, { status: 'Submitted' }]
      }).sort({ createdAt: -1 });
    } else {
      assignments = await Assignment.find().sort({ createdAt: -1 }); // Admin maybe
    }
    res.json(assignments);
  } catch (err) {
    console.error('getAssignments error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getAssignmentStats = async (req, res) => {
  try {
    const assignments = await Assignment.find({ uploadedBy: req.user._id });
    const drafts = assignments.filter(a => a.status === 'Draft').length;
    const submitted = assignments.filter(a => a.status === 'Submitted').length;
    const pending = assignments.filter(a => a.status !== 'Submitted').length;
    const submissionRate = assignments.length ? Math.round((submitted / assignments.length) * 100) : 0;
    res.json({ pending, drafts, submitted, submissionRate });
  } catch (err) {
    console.error('getAssignmentStats error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};
