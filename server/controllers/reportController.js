const Book = require('../models/Book');
const User = require('../models/User');
const Transaction = require('../models/Transaction');
const Fine = require('../models/Fine');
const asyncHandler = require('express-async-handler');

// @desc    Get dashboard statistics
// @route   GET /api/reports/dashboard
// @access  Private (Admin/Librarian)
const getDashboardStats = asyncHandler(async (req, res) => {
  const totalBooks = await Book.countDocuments();
  const totalMembers = await User.countDocuments({ role: 'member' });
  
  const activeIssuesCount = await Transaction.countDocuments({ status: 'issued' });
  const overdueIssuesCount = await Transaction.countDocuments({ 
    status: 'issued', 
    dueDate: { $lt: new Date() } 
  });

  const finesAggregation = await Fine.aggregate([
    { $group: { _id: "$paid", totalAmount: { $sum: "$amount" } } }
  ]);

  let totalFinesCollected = 0;
  let totalPendingFines = 0;

  finesAggregation.forEach(fine => {
    if (fine._id === true) totalFinesCollected = fine.totalAmount;
    if (fine._id === false) totalPendingFines = fine.totalAmount;
  });

  // Recent transactions
  const recentTransactions = await Transaction.find()
    .populate('bookId', 'title')
    .populate('memberId', 'name')
    .sort('-createdAt')
    .limit(5);

  // Category distribution
  const categoryDist = await Book.aggregate([
    { $group: { _id: "$category", count: { $sum: 1 } } }
  ]);

  res.json({
    stats: {
      totalBooks,
      totalMembers,
      activeIssuesCount,
      overdueIssuesCount,
      totalFinesCollected,
      totalPendingFines
    },
    recentTransactions,
    categoryDist: categoryDist.map(c => ({ name: c._id, value: c.count }))
  });
});

module.exports = {
  getDashboardStats
};
