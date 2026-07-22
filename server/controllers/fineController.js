const Fine = require('../models/Fine');
const asyncHandler = require('express-async-handler');

// @desc    Get all fines
// @route   GET /api/fines
// @access  Private (Admin/Librarian)
const getFines = asyncHandler(async (req, res) => {
  const { paid, page = 1, limit = 10 } = req.query;
  const query = {};

  if (paid !== undefined) {
    query.paid = paid === 'true';
  }

  const fines = await Fine.find(query)
    .populate({
      path: 'transactionId',
      populate: { path: 'bookId', select: 'title isbn' }
    })
    .populate('memberId', 'name email')
    .sort('-createdAt')
    .limit(limit * 1)
    .skip((page - 1) * limit)
    .exec();

  const count = await Fine.countDocuments(query);

  res.json({
    fines,
    totalPages: Math.ceil(count / limit),
    currentPage: page
  });
});

// @desc    Get fines for a specific member
// @route   GET /api/fines/member/:memberId
// @access  Private
const getMemberFines = asyncHandler(async (req, res) => {
  // Members can only view their own fines unless admin/librarian
  if (req.user.role === 'member' && req.user._id.toString() !== req.params.memberId) {
    res.status(403);
    throw new Error('Not authorized to view these fines');
  }

  const fines = await Fine.find({ memberId: req.params.memberId })
    .populate({
      path: 'transactionId',
      populate: { path: 'bookId', select: 'title isbn' }
    })
    .sort('-createdAt');

  res.json(fines);
});

// @desc    Mark fine as paid
// @route   PUT /api/fines/:id/pay
// @access  Private (Admin/Librarian)
const payFine = asyncHandler(async (req, res) => {
  const fine = await Fine.findById(req.params.id);

  if (!fine) {
    res.status(404);
    throw new Error('Fine not found');
  }

  if (fine.paid) {
    res.status(400);
    throw new Error('Fine is already paid');
  }

  fine.paid = true;
  fine.paidDate = new Date();
  await fine.save();

  res.json(fine);
});

module.exports = {
  getFines,
  getMemberFines,
  payFine
};
