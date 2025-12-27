// const express = require('express');
// const router = express.Router();
// const Course = require('../models/Course');
// const auth = require('../middleware/authMiddleware');

// // Get all courses (for lecturer)
// router.get('/', auth, async (req, res) => {
//   try {
//     const courses = await Course.find({ lecturer: req.user._id });
//     res.json(courses);
//   } catch (err) {
//     res.status(500).json({ message: 'Server error' });
//   }
// });

// // Add new course
// router.post('/', auth, async (req, res) => {
//   try {
//     const { title } = req.body;
//     const course = new Course({
//       title,
//       lecturer: req.user._id
//     });
//     await course.save();
//     res.status(201).json(course);
//   } catch (err) {
//     res.status(500).json({ message: 'Server error' });
//   }
// });

// // Edit course
// router.put('/:id', auth, async (req, res) => {
//   try {
//     const { title } = req.body;
//     const course = await Course.findOneAndUpdate(
//       { _id: req.params.id, lecturer: req.user._id },
//       { title },
//       { new: true }
//     );
//     if (!course) return res.status(404).json({ message: 'Course not found' });
//     res.json(course);
//   } catch (err) {
//     res.status(500).json({ message: 'Server error' });
//   }
// });

// // Delete course
// router.delete('/:id', auth, async (req, res) => {
//   try {
//     const course = await Course.findOneAndDelete({ _id: req.params.id, lecturer: req.user._id });
//     if (!course) return res.status(404).json({ message: 'Course not found' });
//     res.json({ message: 'Deleted' });
//   } catch (err) {
//     res.status(500).json({ message: 'Server error' });
//   }
// });

// // Search courses
// router.get('/search', auth, async (req, res) => {
//   try {
//     const q = req.query.q || '';
//     const courses = await Course.find({ lecturer: req.user._id, title: { $regex: q, $options: 'i' } });
//     res.json(courses);
//   } catch (err) {
//     res.status(500).json({ message: 'Server error' });
//   }
// });

// // Stats for dashboard
// router.get('/stats', auth, async (req, res) => {
//   try {
//     const activeCourses = await Course.countDocuments({ lecturer: req.user._id });
//     const enrolledStudents = await Course.aggregate([
//       { $match: { lecturer: req.user._id } },
//       { $unwind: '$students' },
//       { $group: { _id: null, count: { $sum: 1 } } }
//     ]);
//     const todayClasses = await Course.countDocuments({ lecturer: req.user._id, todayClass: { $gte: new Date().setHours(0,0,0,0), $lt: new Date().setHours(23,59,59,999) } });
//     res.json({
//       activeCourses,
//       enrolledStudents: enrolledStudents[0]?.count || 0,
//       todayClasses
//     });
//   } catch (err) {
//     res.status(500).json({ message: 'Server error' });
//   }
// });

// module.exports = router;

const express = require('express');
const router = express.Router();
const Course = require('../models/Course');
const protect = require('../middleware/authMiddleware');
const roleAccess = require('../middleware/roleMiddleware');
const {
  getLecturerCourses,
  searchCourses,
  getStats,
  addStudentToCourse,
  removeStudentFromCourse,
  addCourse,
  getStudentSchedule,
  getLecturersByDepartment,
  getAllCourses,
  getDepartments
} = require('../controllers/courseController');

// student-specific: get courses for logged-in student
const { getStudentCourses } = require('../controllers/courseController');

// IMPORTANT: Specific routes MUST come before generic routes

// Get unique departments (for dropdowns)
router.get('/departments', protect, getDepartments);

// Student: get schedule/timetable (must come before GET /mine)
router.get('/schedule', protect, getStudentSchedule);

// Get lecturers by department (for admin course assignment)
router.get('/lecturers/by-department', protect, getLecturersByDepartment);

// Get all courses (for admin)
router.get('/all', protect, getAllCourses);

// Search courses
router.get('/search', protect, searchCourses);

// Stats
router.get('/stats', protect, getStats);

// Get courses for logged-in student (must come before GET /)
router.get('/mine', protect, getStudentCourses);

// Get all courses for logged-in lecturer
router.get('/', protect, getLecturerCourses);

// Add new course (allow passing students array)
router.post('/', protect, addCourse);

// Edit course title
router.put('/:id', protect, async (req, res) => {
  try {
    const { title, lecturer } = req.body;
    const courseId = req.params.id;
    
    // Allow admins to edit any course, lecturers to edit only their own
    const filter = req.user.role === 'Admin' 
      ? { _id: courseId }
      : { _id: courseId, lecturer: req.user._id };
    
    const updateData = { title };
    if (lecturer) updateData.lecturer = lecturer;
    
    const course = await Course.findOneAndUpdate(filter, updateData, { new: true })
      .populate('lecturer', 'name email regNumber')
      .populate('students', 'name email regNumber');
    
    if (!course) return res.status(404).json({ message: 'Course not found' });
    res.json(course);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete course
router.delete('/:id', protect, async (req, res) => {
  try {
    const courseId = req.params.id;
    
    // Allow admins to delete any course, lecturers to delete only their own
    const filter = req.user.role === 'Admin' 
      ? { _id: courseId }
      : { _id: courseId, lecturer: req.user._id };
    
    const course = await Course.findOneAndDelete(filter);
    if (!course) return res.status(404).json({ message: 'Course not found' });
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// add/remove student endpoints
router.post('/add-student', protect, addStudentToCourse);
router.post('/remove-student', protect, removeStudentFromCourse);

module.exports = router;
