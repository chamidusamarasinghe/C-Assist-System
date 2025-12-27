const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');
const multer = require('multer');
const noticeController = require('../controllers/noticeController');
const auth = require('../middleware/authMiddleware');
const permit = require('../middleware/roleMiddleware');

// Ensure uploads/notices directory exists
const uploadsDir = path.join(__dirname, '..', 'uploads', 'notices');
fs.mkdirSync(uploadsDir, { recursive: true });

const storage = multer.diskStorage({
	destination: (_req, _file, cb) => cb(null, uploadsDir),
	filename: (_req, file, cb) => {
		const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
		const ext = path.extname(file.originalname);
		cb(null, `${file.fieldname}-${uniqueSuffix}${ext}`);
	}
});

const upload = multer({
	storage,
	limits: { fileSize: 5 * 1024 * 1024 } // 5MB per file
});

// Get all notices for current user
router.get('/', auth, noticeController.getMyNotices);

// Get all notices (Admin only)
router.get('/all', auth, noticeController.getAllNotices);

// Get users for recipient selection
router.get('/users/for-notice', auth, noticeController.getUsersForNotice);

// Download attachment
router.get('/download/:noticeId/:fileName', auth, noticeController.downloadAttachment);

// Get notice by ID
router.get('/:id', auth, noticeController.getNoticeById);

// Create notice (Lecturer & Admin only)
router.post('/', auth, upload.array('files', 5), noticeController.createNotice);

// Update notice
router.put('/:id', auth, upload.array('files', 5), noticeController.updateNotice);

// Delete notice
router.delete('/:id', auth, noticeController.deleteNotice);

module.exports = router;
