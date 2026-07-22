const User = require('../models/User');
const Transaction = require('../models/Transaction');
const asyncHandler = require('express-async-handler');
const bcrypt = require('bcryptjs');

// @desc    Get all members
// @route   GET /api/members
// @access  Private (Admin/Librarian)
const getMembers = asyncHandler(async (req, res) => {
  const { search, page = 1, limit = 10 } = req.query;
  const query = { role: 'member' };

  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } }
    ];
  }

  const members = await User.find(query)
    .select('-password')
    .limit(limit * 1)
    .skip((page - 1) * limit)
    .exec();

  const count = await User.countDocuments(query);

  res.json({
    members,
    totalPages: Math.ceil(count / limit),
    currentPage: page
  });
});

// @desc    Get single member with history
// @route   GET /api/members/:id
// @access  Private (Admin/Librarian)
const getMemberById = asyncHandler(async (req, res) => {
  const member = await User.findById(req.params.id).select('-password');

  if (member) {
    const history = await Transaction.find({ memberId: member._id })
      .populate('bookId', 'title isbn')
      .sort('-createdAt');
      
    res.json({ ...member._doc, history });
  } else {
    res.status(404);
    throw new Error('Member not found');
  }
});

// @desc    Create a member
// @route   POST /api/members
// @access  Private (Admin/Librarian)
const createMember = asyncHandler(async (req, res) => {
  const { name, email, password, phone, address } = req.body;

  const userExists = await User.findOne({ email });

  if (userExists) {
    res.status(400);
    throw new Error('User already exists');
  }

  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password || 'password123', salt);

  const member = await User.create({
    name,
    email,
    password: hashedPassword,
    role: 'member',
    phone,
    address
  });

  const memberResponse = member.toObject();
  delete memberResponse.password;

  res.status(201).json(memberResponse);
});

// @desc    Update a member
// @route   PUT /api/members/:id
// @access  Private (Admin/Librarian)
const updateMember = asyncHandler(async (req, res) => {
  const member = await User.findById(req.params.id);

  if (member) {
    // Exclude password from general update
    const { password, ...updateData } = req.body;
    
    if (password) {
       const salt = await bcrypt.genSalt(10);
       updateData.password = await bcrypt.hash(password, salt);
    }

    const updatedMember = await User.findByIdAndUpdate(req.params.id, updateData, { new: true }).select('-password');
    res.json(updatedMember);
  } else {
    res.status(404);
    throw new Error('Member not found');
  }
});

// @desc    Deactivate a member
// @route   DELETE /api/members/:id
// @access  Private (Admin)
const deleteMember = asyncHandler(async (req, res) => {
  const member = await User.findById(req.params.id);

  if (member) {
    member.active = false;
    await member.save();
    res.json({ message: 'Member deactivated' });
  } else {
    res.status(404);
    throw new Error('Member not found');
  }
});

module.exports = {
  getMembers,
  getMemberById,
  createMember,
  updateMember,
  deleteMember
};
