const express = require('express');
const router = express.Router();
const User = require('../models/User');
const auth = require('../middleware/authMiddleware');
const permit = require('../middleware/roleMiddleware');

// Get all students
router.get('/', async (req, res) => {
  try {
    const students = await User.find({ role: 'Student' }, '_id name');
    res.json(students);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
