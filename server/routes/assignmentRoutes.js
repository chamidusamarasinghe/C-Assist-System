const express = require('express');
const router = express.Router();
const assignmentController = require('../controllers/assignmentController');
const auth = require('../middleware/authMiddleware');
const permit = require('../middleware/roleMiddleware');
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

// debug logs to help find undefined middleware during startup
console.log('assignmentRoutes init -> assignmentController:', typeof assignmentController);
console.log('assignmentRoutes init -> auth:', typeof auth);
console.log('assignmentRoutes init -> permit:', typeof permit);
console.log('assignmentRoutes init -> multer:', typeof multer);
console.log('assignmentRoutes init -> upload.single exists:', typeof upload.single);
console.log('assignmentRoutes init -> createAssignment:', typeof (assignmentController && assignmentController.createAssignment));

// ===== SPECIFIC ROUTES (must come before generic :id routes) =====
// Lecturer: save draft
router.post('/draft', auth, assignmentController.saveDraft);
// Lecturer: get stats
router.get('/stats', auth, assignmentController.getAssignmentStats);
// Upcoming assignments for calendar
router.get('/upcoming/list', auth, assignmentController.getUpcoming);
// Overdue assignments (for notifications)
router.get('/overdue/list', auth, assignmentController.getOverdue);
// Student: get submitted assignments (show submission history)
router.get('/submitted/list', auth, assignmentController.getSubmittedAssignments);

// ===== GENERIC ID ROUTES =====
// Lecturer: upload assignment (with file)
router.post('/', auth, upload.single('file'), assignmentController.createAssignment);
// Preview assignment (any authenticated user who has access can fetch preview)
router.get('/:id/preview', auth, assignmentController.previewAssignment);
// Download assignment file
router.get('/:id/download', auth, assignmentController.downloadAssignmentFile);
// Download student submission file
router.get('/:assignmentId/submission/:studentId/download', auth, assignmentController.downloadSubmissionFile);
// Grade a student submission
router.patch('/:assignmentId/grade/:studentId', auth, assignmentController.gradeSubmission);
// Student: submit assignment answer (with file upload support)
router.post('/:id/submit', auth, upload.single('file'), assignmentController.submitAssignment);
// Admin/Lecturer: set extension/allow late
router.patch('/:id/extension', auth, assignmentController.setExtension);
// Lecturer: edit assignment
router.put('/:id', auth, upload.single('file'), assignmentController.editAssignment);
// Lecturer: delete assignment
router.delete('/:id', auth, assignmentController.deleteAssignment);
// All: view assignments
router.get('/', auth, assignmentController.getAssignments);

module.exports = router;