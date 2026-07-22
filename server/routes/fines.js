const express = require('express');
const router = express.Router();
const { getFines, payFine, getMemberFines } = require('../controllers/fineController');
const { protect, authorize } = require('../middleware/auth');

router.route('/')
  .get(protect, authorize('admin', 'librarian'), getFines);

router.get('/member/:memberId', protect, getMemberFines);

router.put('/:id/pay', protect, authorize('admin', 'librarian'), payFine);

module.exports = router;
