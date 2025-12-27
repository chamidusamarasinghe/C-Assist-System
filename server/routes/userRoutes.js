const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');
const multer = require('multer');
const userController = require('../controllers/userController');
const auth = require('../middleware/authMiddleware');
const permit = require('../middleware/roleMiddleware');

// Profile image upload storage
const profileDir = path.join(__dirname, '..', 'uploads', 'profile');
console.log('Creating profile directory:', profileDir);
fs.mkdirSync(profileDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    console.log('Multer destination called');
    cb(null, profileDir);
  },
  filename: (_req, file, cb) => {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const ext = path.extname(file.originalname);
    const filename = `profile-${uniqueSuffix}${ext}`;
    console.log('Multer filename:', filename);
    cb(null, filename);
  }
});

const upload = multer({ 
  storage,
  limits: { fileSize: 3 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    console.log('Multer fileFilter - received file:', {
      fieldname: file.fieldname,
      originalname: file.originalname,
      mimetype: file.mimetype,
      encoding: file.encoding
    });
    if (file.fieldname === 'profileImage') {
      cb(null, true);
    } else {
      console.log('File rejected - fieldname:', file.fieldname);
      cb(new Error('Unexpected field'));
    }
  }
});

// Excel file upload storage
const uploadDir = path.join(__dirname, '..', 'uploads', 'excel');
fs.mkdirSync(uploadDir, { recursive: true });
const excelStorage = multer.memoryStorage();
const excelUpload = multer({ 
  storage: excelStorage, 
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (['.xlsx', '.xls', '.csv'].includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error('Only Excel or CSV files are allowed'));
    }
  }
});

// Self service
router.get('/me', auth, userController.getMe);

// Add logging middleware for profile updates
router.put('/me', auth, (req, res, next) => {
  console.log('PUT /api/users/me received:', {
    method: req.method,
    contentType: req.get('content-type'),
    hasFile: !!req.file
  });
  next();
}, upload.single('profileImage'), (req, res, next) => {
  console.log('After multer processing:', {
    file: req.file ? { fieldname: req.file.fieldname, filename: req.file.filename, size: req.file.size } : 'none',
    body: { name: req.body.name, email: req.body.email }
  });
  next();
}, userController.updateMe);

// Admin: Download Excel template (MUST be before GET /)
router.get('/template/download', userController.getExcelTemplate);

// Admin: Bulk upload users from Excel (MUST be before POST /)
router.post('/bulk-upload', excelUpload.single('file'), userController.bulkUploadUsers);

// Lecturer: view, update, delete students (MUST be before generic :id routes)
router.get('/students', async (req, res) => {
  const students = await require('../models/User').find({ role: 'Student' });
  res.json(students);
});
router.put('/students/:id', userController.updateUser);
router.delete('/students/:id', userController.deleteUser);

// Admin: view, edit, delete all users (generic routes AFTER specific routes)
router.get('/', auth, userController.getAllUsers);
router.post('/', auth, userController.createUser);
router.put('/:id', auth, userController.updateUser);
router.delete('/:id', auth, userController.deleteUser);

module.exports = router;