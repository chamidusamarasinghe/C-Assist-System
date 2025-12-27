const express = require('express');
const router = express.Router();
const Course = require('../models/Course');
const User = require('../models/User');
const auth = require('../middleware/authMiddleware');
const courseController = require('../controllers/courseController');

// IMPORTANT: Specific routes MUST come before generic routes

// Lecturer: get schedule/timetable (must come before GET /)
router.get('/schedule', auth, courseController.getLecturerSchedule);

// Lecturer: get my courses (for dropdown selections) (must come before GET /)
router.get('/my-courses', auth, async (req, res) => {
  try {
    console.log('Getting courses for lecturer:', req.user ? req.user._id : 'NO USER');
    
    if (!req.user) {
      return res.status(401).json({ message: 'User not authenticated' });
    }
    
    const courses = await Course.find({ lecturer: req.user._id }).select('_id title code');
    console.log('Found courses:', courses.length);
    res.json(courses);
  } catch (err) {
    console.error('Error fetching lecturer courses:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Lecturer: create a new course and assign students
router.post('/', auth, async (req, res) => {
  try {
    const { title, description, students } = req.body; // students: array of user IDs
    const course = new Course({
      title,
      description,
      lecturer: req.user._id,
      students
    });
    await course.save();
    res.status(201).json(course);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Lecturer: get all courses they teach, with assigned students (GENERIC - must be last)
router.get('/', auth, async (req, res) => {
  try {
    const courses = await Course.find({ lecturer: req.user._id }).populate('students', 'name email');
    res.json(courses);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
