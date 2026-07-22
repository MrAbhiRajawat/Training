const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
require('dotenv').config();

const seedAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/library_management');

    const adminExists = await User.findOne({ email: 'admin@library.com' });

    if (!adminExists) {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash('admin123', salt);

      await User.create({
        name: 'System Admin',
        email: 'admin@library.com',
        password: hashedPassword,
        role: 'admin',
        phone: '1234567890'
      });
      console.log('Admin account seeded: admin@library.com / admin123');
    } else {
      console.log('Admin account already exists.');
    }

    process.exit();
  } catch (error) {
    console.error('Error seeding admin:', error);
    process.exit(1);
  }
};

seedAdmin();
