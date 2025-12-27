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
const videoController = require('../controllers/videoController');

// Lecturer upload video
router.post('/', protect, roleAccess(['Lecturer']), upload.single('file'), videoController.uploadVideo);

// Lecturer: list own videos
router.get('/mine', protect, roleAccess(['Lecturer']), videoController.getLecturerVideos);

// Get videos for a course (students/lecturers)
router.get('/course/:id', protect, videoController.getVideosByCourse);

// Students: get videos for courses they are enrolled in
router.get('/student/mine', protect, roleAccess(['Student']), videoController.getVideosForStudent);

// Download
// Stream (supports Range requests for HTML5 video)
router.get('/:id/stream', protect, videoController.streamVideo);

// Download
router.get('/:id/download', protect, videoController.downloadVideo);

module.exports = router;
