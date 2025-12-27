const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');
const multer = require('multer');
const auth = require('../middleware/authMiddleware');
const permit = require('../middleware/roleMiddleware');
const paymentController = require('../controllers/paymentController');

const receiptDir = path.join(__dirname, '..', 'uploads', 'receipts');
fs.mkdirSync(receiptDir, { recursive: true });
const storage = multer.diskStorage({
	destination: (_req, _file, cb) => cb(null, receiptDir),
	filename: (_req, file, cb) => {
		const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
		const ext = path.extname(file.originalname);
		cb(null, `receipt-${unique}${ext}`);
	}
});
const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 } });

// Student/Lecturer create payment (mock immediate success)
router.post('/', auth, upload.single('receipt'), paymentController.createPayment);

// Student/Lecturer view own payments
router.get('/me', auth, paymentController.getMyPayments);

// Admin endpoints
router.get('/stats', auth, permit('Admin'), paymentController.getPaymentStats);
router.get('/export/csv', auth, permit('Admin'), paymentController.exportPayments);
router.get('/export/excel', auth, permit('Admin'), paymentController.exportPaymentsExcel);
router.get('/', auth, permit('Admin'), paymentController.getAllPayments);
router.patch('/:id/status', auth, permit('Admin'), paymentController.updatePaymentStatus);
router.delete('/:id', auth, permit('Admin'), paymentController.deletePayment);

// Download receipt (auth required)
router.get('/:id/receipt', auth, paymentController.downloadReceipt);

module.exports = router;
