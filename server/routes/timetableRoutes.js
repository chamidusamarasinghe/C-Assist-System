const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const protect = require('../middleware/authMiddleware');
const {
  getAllTimetables,
  getTimetablesByDepartment,
  uploadTimetable,
  deleteTimetable,
  downloadTimetable
} = require('../controllers/timetableController');

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/timetables');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const fileFilter = (req, file, cb) => {
  if (file.mimetype === 'application/pdf') {
    cb(null, true);
  } else {
    cb(new Error('Only PDF files are allowed'), false);
  }
};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

// Get all timetables
router.get('/', protect, getAllTimetables);

// Get timetables by department
router.get('/department/:department', protect, getTimetablesByDepartment);

// Upload timetable
router.post('/', protect, upload.single('timetable'), uploadTimetable);

// Download timetable
router.get('/download/:id', protect, downloadTimetable);

// Delete timetable
router.delete('/:id', protect, deleteTimetable);

module.exports = router;
