const Payment = require('../models/Payment');
const User = require('../models/User');

// Create payment (student or lecturer self-service)
exports.createPayment = async (req, res) => {
	try {
		const { feeType, amount, method, description } = req.body;
		if (!feeType || !amount) {
			return res.status(400).json({ message: 'feeType and amount are required' });
		}
		const payment = new Payment({
			user: req.user._id,
			role: req.user.role,
			feeType,
			amount,
			method: method || 'Card',
			description: description || '',
			status: 'Paid', // assuming immediate success for mock
			paidAt: new Date(),
			createdBy: req.user._id
		});

		if (req.file) {
			payment.receiptFile = {
				fileName: req.file.filename,
				path: `/uploads/receipts/${req.file.filename}`,
				mimeType: req.file.mimetype
			};
		}

		await payment.save();
		res.status(201).json(payment);
	} catch (err) {
		console.error('createPayment error', err);
		res.status(500).json({ message: 'Server error creating payment' });
	}
};

// Get my payments
exports.getMyPayments = async (req, res) => {
	try {
		const payments = await Payment.find({ user: req.user._id }).sort({ createdAt: -1 }).lean();
		res.json(payments);
	} catch (err) {
		res.status(500).json({ message: 'Server error fetching payments' });
	}
};

// Admin list with filters
exports.getAllPayments = async (req, res) => {
	try {
		const { role, feeType, status } = req.query;
		const filter = {};
		if (role) filter.role = role;
		if (feeType) filter.feeType = feeType;
		if (status) filter.status = status;
		const payments = await Payment.find(filter)
			.populate('user', 'name email regNumber role')
			.sort({ createdAt: -1 })
			.lean();
		res.json(payments);
	} catch (err) {
		res.status(500).json({ message: 'Server error fetching payments' });
	}
};

// Admin export (mock CSV)
exports.exportPayments = async (req, res) => {
	try {
		const payments = await Payment.find({}).populate('user', 'name email regNumber role').lean();
		const headers = 'Name,Email,RegNumber,Role,FeeType,Amount,Status,Method,PaidAt\n';
		const rows = payments.map(p => [
			p.user?.name || '',
			p.user?.email || '',
			p.user?.regNumber || '',
			p.role || '',
			p.feeType,
			p.amount,
			p.status,
			p.method,
			p.paidAt ? new Date(p.paidAt).toISOString() : ''
		].join(',')).join('\n');
		const csv = headers + rows;
		res.setHeader('Content-Type', 'text/csv');
		res.setHeader('Content-Disposition', 'attachment; filename="payments.csv"');
		res.send(csv);
	} catch (err) {
		res.status(500).json({ message: 'Server error exporting payments' });
	}
};

// Download receipt
exports.downloadReceipt = async (req, res) => {
	try {
		const payment = await Payment.findById(req.params.id).lean();
		if (!payment || !payment.receiptFile?.path) return res.status(404).json({ message: 'Receipt not found' });
		const filePath = require('path').join(__dirname, '..', payment.receiptFile.path);
		res.download(filePath, payment.receiptFile.fileName || 'receipt.pdf');
	} catch (err) {
		res.status(500).json({ message: 'Server error downloading receipt' });
	}
};

// Get payment statistics
exports.getPaymentStats = async (req, res) => {
	try {
		const totalPayments = await Payment.countDocuments();
		const paidPayments = await Payment.countDocuments({ status: 'Paid' });
		const pendingPayments = await Payment.countDocuments({ status: 'Pending' });
		const failedPayments = await Payment.countDocuments({ status: 'Failed' });

		const totalAmountResult = await Payment.aggregate([
			{ $match: { status: 'Paid' } },
			{ $group: { _id: null, total: { $sum: '$amount' } } }
		]);
		const totalAmount = totalAmountResult[0]?.total || 0;

		const pendingAmountResult = await Payment.aggregate([
			{ $match: { status: 'Pending' } },
			{ $group: { _id: null, total: { $sum: '$amount' } } }
		]);
		const pendingAmount = pendingAmountResult[0]?.total || 0;

		res.json({
			totalPayments,
			paidPayments,
			pendingPayments,
			failedPayments,
			totalAmount,
			pendingAmount
		});
	} catch (err) {
		console.error('getPaymentStats error:', err);
		res.status(500).json({ message: 'Server error fetching payment stats' });
	}
};

// Update payment status (Admin only)
exports.updatePaymentStatus = async (req, res) => {
	try {
		const { status, notes } = req.body;
		if (!['Pending', 'Paid', 'Failed'].includes(status)) {
			return res.status(400).json({ message: 'Invalid status' });
		}

		const payment = await Payment.findById(req.params.id);
		if (!payment) return res.status(404).json({ message: 'Payment not found' });

		payment.status = status;
		if (notes) payment.notes = notes;
		if (status === 'Paid' && !payment.paidAt) {
			payment.paidAt = new Date();
		}

		await payment.save();
		const updated = await Payment.findById(payment._id).populate('user', 'name email regNumber role');
		res.json(updated);
	} catch (err) {
		console.error('updatePaymentStatus error:', err);
		res.status(500).json({ message: 'Server error updating payment' });
	}
};

// Delete payment (Admin only)
exports.deletePayment = async (req, res) => {
	try {
		const payment = await Payment.findByIdAndDelete(req.params.id);
		if (!payment) return res.status(404).json({ message: 'Payment not found' });
		res.json({ message: 'Payment deleted successfully' });
	} catch (err) {
		console.error('deletePayment error:', err);
		res.status(500).json({ message: 'Server error deleting payment' });
	}
};

// Export payments as Excel
exports.exportPaymentsExcel = async (req, res) => {
	try {
		const payments = await Payment.find({}).populate('user', 'name email regNumber role').lean();
		
		const ExcelJS = require('exceljs');
		const workbook = new ExcelJS.Workbook();
		const worksheet = workbook.addWorksheet('Payments');

		// Add headers
		worksheet.columns = [
			{ header: 'Name', key: 'name', width: 20 },
			{ header: 'Email', key: 'email', width: 25 },
			{ header: 'Reg Number', key: 'regNumber', width: 15 },
			{ header: 'Role', key: 'role', width: 10 },
			{ header: 'Fee Type', key: 'feeType', width: 12 },
			{ header: 'Amount', key: 'amount', width: 12 },
			{ header: 'Currency', key: 'currency', width: 10 },
			{ header: 'Status', key: 'status', width: 10 },
			{ header: 'Method', key: 'method', width: 10 },
			{ header: 'Paid At', key: 'paidAt', width: 18 },
			{ header: 'Created At', key: 'createdAt', width: 18 }
		];

		// Style header row
		worksheet.getRow(1).font = { bold: true };
		worksheet.getRow(1).fill = {
			type: 'pattern',
			pattern: 'solid',
			fgColor: { argb: 'FF4F46E5' }
		};
		worksheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };

		// Add data rows
		payments.forEach(p => {
			worksheet.addRow({
				name: p.user?.name || '',
				email: p.user?.email || '',
				regNumber: p.user?.regNumber || '',
				role: p.role || '',
				feeType: p.feeType,
				amount: p.amount,
				currency: p.currency || 'USD',
				status: p.status,
				method: p.method || '',
				paidAt: p.paidAt ? new Date(p.paidAt).toLocaleString() : '',
				createdAt: p.createdAt ? new Date(p.createdAt).toLocaleString() : ''
			});
		});

		res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
		res.setHeader('Content-Disposition', 'attachment; filename="payments_report.xlsx"');

		await workbook.xlsx.write(res);
		res.end();
	} catch (err) {
		console.error('exportPaymentsExcel error:', err);
		res.status(500).json({ message: 'Server error exporting payments' });
	}
};
