const Transaction = require('../models/Transaction');
const Book = require('../models/Book');
const User = require('../models/User');
const Fine = require('../models/Fine');
const asyncHandler = require('express-async-handler');

// @desc    Get all transactions
// @route   GET /api/transactions
// @access  Private
const getTransactions = asyncHandler(async (req, res) => {
  const { status, page = 1, limit = 10 } = req.query;
  const query = {};

  // If normal member, only show their transactions
  if (req.user.role === 'member') {
    query.memberId = req.user._id;
  }

  if (status) {
    query.status = status;
  }

  const transactions = await Transaction.find(query)
    .populate('bookId', 'title isbn coverImage')
    .populate('memberId', 'name email')
    .sort('-issueDate')
    .limit(limit * 1)
    .skip((page - 1) * limit)
    .exec();

  const count = await Transaction.countDocuments(query);

  res.json({
    transactions,
    totalPages: Math.ceil(count / limit),
    currentPage: page
  });
});

// @desc    Issue a book
// @route   POST /api/transactions/issue
// @access  Private (Admin/Librarian)
const issueBook = asyncHandler(async (req, res) => {
  const { bookId, memberId, dueDate } = req.body;

  const book = await Book.findById(bookId);
  if (!book) {
    res.status(404);
    throw new Error('Book not found');
  }

  if (book.availableCopies < 1) {
    res.status(400);
    throw new Error('Book is currently out of stock');
  }

  const member = await User.findById(memberId);
  if (!member || !member.active) {
    res.status(400);
    throw new Error('Invalid or inactive member');
  }

  // Calculate default due date (14 days from now)
  const defaultDueDate = new Date();
  defaultDueDate.setDate(defaultDueDate.getDate() + 14);

  const transaction = await Transaction.create({
    bookId,
    memberId,
    dueDate: dueDate || defaultDueDate,
    issuedBy: req.user._id
  });

  // Decrease available copies
  book.availableCopies -= 1;
  await book.save();

  res.status(201).json(transaction);
});

// @desc    Return a book
// @route   PUT /api/transactions/return/:id
// @access  Private (Admin/Librarian)
const returnBook = asyncHandler(async (req, res) => {
  const transaction = await Transaction.findById(req.params.id);

  if (!transaction) {
    res.status(404);
    throw new Error('Transaction not found');
  }

  if (transaction.status === 'returned') {
    res.status(400);
    throw new Error('Book already returned');
  }

  transaction.returnDate = new Date();
  transaction.status = 'returned';
  await transaction.save();

  // Increase available copies
  const book = await Book.findById(transaction.bookId);
  if (book) {
    book.availableCopies += 1;
    await book.save();
  }

  // Check for fine (if return date is past due date)
  let fine = null;
  if (transaction.returnDate > transaction.dueDate) {
    const diffTime = Math.abs(transaction.returnDate - transaction.dueDate);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
    
    // Fine rate: Rs 2 per day
    const fineAmount = diffDays * 2;

    fine = await Fine.create({
      transactionId: transaction._id,
      memberId: transaction.memberId,
      amount: fineAmount,
      reason: `Overdue by ${diffDays} days`
    });
  }

  res.json({ transaction, fine });
});

// @desc    Get overdue transactions
// @route   GET /api/transactions/overdue
// @access  Private (Admin/Librarian)
const getOverdueTransactions = asyncHandler(async (req, res) => {
  const transactions = await Transaction.find({
    status: 'issued',
    dueDate: { $lt: new Date() }
  })
    .populate('bookId', 'title isbn')
    .populate('memberId', 'name email')
    .sort('dueDate');

  res.json(transactions);
});

module.exports = {
  getTransactions,
  issueBook,
  returnBook,
  getOverdueTransactions
};
