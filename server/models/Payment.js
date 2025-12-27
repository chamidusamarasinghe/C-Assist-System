const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
	user: { type: mongoose.Schema.Types.Mixed, ref: 'User', required: true },
	role: { type: String, enum: ['Student', 'Lecturer'], required: true },
	feeType: { type: String, enum: ['Annual', 'Resit', 'Medical'], required: true },
	description: { type: String, trim: true },
	amount: { type: Number, required: true },
	currency: { type: String, default: 'USD' },
	method: { type: String, enum: ['Card', 'Bank', 'UPI', 'Cash', 'Other'], default: 'Card' },
	status: { type: String, enum: ['Pending', 'Paid', 'Failed'], default: 'Pending' },
	receiptFile: {
		fileName: String,
		path: String,
		mimeType: String
	},
	paidAt: { type: Date },
	createdBy: { type: mongoose.Schema.Types.Mixed, ref: 'User' },
	notes: String
}, { timestamps: true });

module.exports = mongoose.model('Payment', paymentSchema);
