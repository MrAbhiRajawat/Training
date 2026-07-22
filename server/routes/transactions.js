const express = require('express');
const router = express.Router();
const {
  getTransactions,
  issueBook,
  returnBook,
  getOverdueTransactions
} = require('../controllers/transactionController');
const { protect, authorize } = require('../middleware/auth');

router.route('/')
  .get(protect, getTransactions);

router.post('/issue', protect, authorize('admin', 'librarian'), issueBook);
router.put('/return/:id', protect, authorize('admin', 'librarian'), returnBook);
router.get('/overdue', protect, authorize('admin', 'librarian'), getOverdueTransactions);

module.exports = router;
