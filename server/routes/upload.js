const express = require('express');
const router = express.Router();
const { upload } = require('../config/cloudinary');
const { protect, authorize } = require('../middleware/auth');

router.post('/', protect, authorize('admin', 'librarian'), upload.single('image'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'Please upload an image' });
  }
  res.json({ imageUrl: req.file.path });
});

module.exports = router;
