const express = require('express');
const router = express.Router();
const protect = require('../middleware/authMiddleware');
const roleAccess = require('../middleware/roleMiddleware');
const multer = require('multer');
const path = require('path');

// Configure multer to preserve original filenames with extensions
const storage = multer.diskStorage({
  destination: 'uploads/',
  filename: (req, file, cb) => {
    // Preserve original filename with extension
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    const name = path.basename(file.originalname, ext);
    cb(null, name + '-' + uniqueSuffix + ext);
  }
});

const upload = multer({ storage });
const {
  createBlog,
  getBlogsByCourse,
  getBlogsForStudent,
  getLecturerBlogs,
  getBlogById,
  downloadBlogAttachment
} = require('../controllers/blogController');

// Lecturer creates blog (optional file attachment)
router.post('/', protect, roleAccess(['Lecturer']), upload.single('file'), createBlog);

// Get blogs for a course
router.get('/course/:id', protect, getBlogsByCourse);

// Student: get blogs for courses they are enrolled in
router.get('/student/mine', protect, roleAccess(['Student']), getBlogsForStudent);

// Lecturer: get own blogs
router.get('/mine', protect, roleAccess(['Lecturer']), getLecturerBlogs);

// Get blog by id
router.get('/:id', protect, getBlogById);

// Download attachment
router.get('/:id/download', protect, downloadBlogAttachment);

module.exports = router;
