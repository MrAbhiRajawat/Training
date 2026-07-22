const mongoose = require('mongoose');

const fineSchema = new mongoose.Schema({
  transactionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Transaction', required: true, unique: true },
  memberId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  amount: { type: Number, required: true, min: 0 },
  reason: { type: String, default: 'Overdue return' },
  paid: { type: Boolean, default: false, index: true },
  paidDate: { type: Date, default: null }
}, { timestamps: true });

module.exports = mongoose.model('Fine', fineSchema);
