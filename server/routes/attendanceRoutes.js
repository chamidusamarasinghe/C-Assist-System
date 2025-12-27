const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const attendanceController = require('../controllers/attendanceController');
const auth = require('../middleware/authMiddleware');
const permit = require('../middleware/roleMiddleware');

// Configure multer for Excel file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    console.log('Multer destination - saving to uploads/');
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const filename = Date.now() + '-' + file.originalname;
    console.log('Multer filename:', filename);
    cb(null, filename);
  }
});

const upload = multer({ 
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    console.log('Multer fileFilter - checking:', file.originalname);
    const ext = path.extname(file.originalname).toLowerCase();
    if (ext !== '.xlsx' && ext !== '.xls') {
      console.error('Invalid file type:', ext);
      return cb(new Error('Only Excel files (.xlsx, .xls) are allowed'));
    }
    console.log('File type valid:', ext);
    cb(null, true);
  }
});

// Middleware to handle multer errors
const handleMulterError = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    console.error('Multer error:', err.message);
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ message: 'File too large. Maximum size is 5MB' });
    }
    return res.status(400).json({ message: `Upload error: ${err.message}` });
  } else if (err) {
    console.error('File upload error:', err.message);
    return res.status(400).json({ message: err.message });
  }
  next();
};

// Lecturer/Admin: upload Excel file for attendance
router.post('/upload-excel', 
  auth,
  upload.single('file'), 
  handleMulterError,
  attendanceController.uploadExcelAttendance
);

// Lecturer/Admin: get students by course
router.get('/students/:courseId', auth, attendanceController.getStudentsByCourse);

// Student/Lecturer: get attendance records for a course (student filtered)
router.get('/course/:courseId', auth, attendanceController.getCourseAttendanceForStudent);

// Lecturer/Admin: download Excel template (must come before GET /)
router.get('/template/:courseId?', auth, attendanceController.downloadTemplate);

// Student: attendance summary
router.get('/student/summary', auth, attendanceController.getStudentSummary);

// Lecturer: attendance summary per student/course (must come before GET /)
router.get('/lecturer/summary/:courseId?', auth, attendanceController.getLecturerSummary);

// Lecturer: get attendance records
router.get('/', auth, attendanceController.getAttendance);

// Lecturer: upload attendance
router.post('/', auth, attendanceController.saveDraftAttendance);

module.exports = router;
