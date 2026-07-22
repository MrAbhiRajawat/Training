const express = require('express');
const router = express.Router();
const {
  getMembers,
  getMemberById,
  createMember,
  updateMember,
  deleteMember
} = require('../controllers/memberController');
const { protect, authorize } = require('../middleware/auth');

router.route('/')
  .get(protect, authorize('admin', 'librarian'), getMembers)
  .post(protect, authorize('admin', 'librarian'), createMember);

router.route('/:id')
  .get(protect, authorize('admin', 'librarian'), getMemberById)
  .put(protect, authorize('admin', 'librarian'), updateMember)
  .delete(protect, authorize('admin'), deleteMember);

module.exports = router;
