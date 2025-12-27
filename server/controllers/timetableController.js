const Timetable = require('../models/Timetable');
const path = require('path');
const fs = require('fs');

// Get all timetables (filtered by department for students/lecturers)
exports.getAllTimetables = async (req, res) => {
  try {
    const userRole = req.user.role;
    let query = {};

    // If user is student or lecturer, filter by their department
    if (userRole === 'Student' || userRole === 'Lecturer') {
      const User = require('../models/User');
      const Student = require('../models/Student');
      const Lecturer = require('../models/Lecturer');

      let userDepartment = null;

      if (userRole === 'Student') {
        const student = await Student.findOne({ user: req.user._id });
        userDepartment = student?.department;
      } else if (userRole === 'Lecturer') {
        const lecturer = await Lecturer.findOne({ user: req.user._id });
        userDepartment = lecturer?.department;
      }

      if (userDepartment) {
        query.department = userDepartment;
      }
    }

    const timetables = await Timetable.find(query)
      .populate('uploadedBy', 'name email')
      .sort({ uploadedAt: -1 });
    res.json(timetables);
  } catch (error) {
    console.error('Error fetching timetables:', error);
    res.status(500).json({ message: 'Server error fetching timetables' });
  }
};

// Get timetables by department
exports.getTimetablesByDepartment = async (req, res) => {
  try {
    const { department } = req.params;
    const timetables = await Timetable.find({ department })
      .populate('uploadedBy', 'name email')
      .sort({ uploadedAt: -1 });
    res.json(timetables);
  } catch (error) {
    console.error('Error fetching timetables:', error);
    res.status(500).json({ message: 'Error fetching timetables', error: error.message });
  }
};

// Upload timetable
exports.uploadTimetable = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const { title, department, semester, year } = req.body;

    if (!title || !department || !semester || !year) {
      // Delete uploaded file if validation fails
      if (req.file && req.file.path) {
        fs.unlinkSync(req.file.path);
      }
      return res.status(400).json({ message: 'Missing required fields: title, department, semester, year' });
    }

    const timetable = new Timetable({
      title,
      department,
      semester,
      year,
      fileName: req.file.originalname,
      filePath: req.file.path,
      fileSize: req.file.size,
      uploadedBy: req.user._id
    });

    await timetable.save();

    const populated = await Timetable.findById(timetable._id)
      .populate('uploadedBy', 'name email');

    res.status(201).json({ message: 'Timetable uploaded successfully', timetable: populated });
  } catch (error) {
    console.error('Error uploading timetable:', error);
    // Delete uploaded file if error occurs
    if (req.file && req.file.path) {
      fs.unlinkSync(req.file.path);
    }
    res.status(500).json({ message: 'Error uploading timetable', error: error.message });
  }
};

// Delete timetable
exports.deleteTimetable = async (req, res) => {
  try {
    const { id } = req.params;
    const timetable = await Timetable.findById(id);

    if (!timetable) {
      return res.status(404).json({ message: 'Timetable not found' });
    }

    // Delete the file from filesystem
    if (timetable.filePath && fs.existsSync(timetable.filePath)) {
      fs.unlinkSync(timetable.filePath);
    }

    await Timetable.findByIdAndDelete(id);
    res.json({ message: 'Timetable deleted successfully' });
  } catch (error) {
    console.error('Error deleting timetable:', error);
    res.status(500).json({ message: 'Error deleting timetable', error: error.message });
  }
};

// Download timetable
exports.downloadTimetable = async (req, res) => {
  try {
    const { id } = req.params;
    const timetable = await Timetable.findById(id);

    if (!timetable) {
      return res.status(404).json({ message: 'Timetable not found' });
    }

    if (!fs.existsSync(timetable.filePath)) {
      return res.status(404).json({ message: 'File not found on server' });
    }

    res.download(timetable.filePath, timetable.fileName);
  } catch (error) {
    console.error('Error downloading timetable:', error);
    res.status(500).json({ message: 'Error downloading timetable', error: error.message });
  }
};
