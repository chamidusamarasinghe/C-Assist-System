const express = require('express');
const router = express.Router();
const verifyToken = require('../middleware/authMiddleware');
const User = require('../models/User');
const Course = require('../models/Course');
const Payment = require('../models/Payment');

router.get('/dashboard', (req, res) => {
  const role = req.user.role;

  switch (role) {
    case 'admin': return res.json({ adminData: [] });
    case 'lecturer': return res.json({ lecturerData: [] });
    default: return res.json({ studentData: [] });
  }
});

// Admin header statistics
router.get('/admin-stats', verifyToken, async (req, res) => {
  try {
    // Count active users
    const activeUsers = await User.countDocuments();
    
    // Count courses
    const totalCourses = await Course.countDocuments();
    
    // Calculate revenue
    const payments = await Payment.find();
    const totalRevenue = payments.reduce((sum, p) => sum + (p.amount || 0), 0);
    
    res.json({
      activeUsers,
      totalCourses,
      totalRevenue
    });
  } catch (error) {
    console.error('Admin stats error:', error);
    res.status(500).json({ message: 'Error fetching admin statistics' });
  }
});

module.exports = router;
