const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema({
  title: { type: String, required: true, index: true },
  author: { type: String, required: true, index: true },
  isbn: { type: String, required: true, unique: true, index: true },
  publisher: { type: String },
  category: { 
    type: String, 
    enum: ['Fiction', 'Non-Fiction', 'Science', 'History', 'Technology', 'Literature', 'Other'],
    required: true,
    index: true 
  },
  totalCopies: { type: Number, required: true, min: 1, default: 1 },
  availableCopies: { type: Number, required: true, min: 0, default: 1 },
  description: { type: String },
  coverImage: { type: String }, // Cloudinary URL
  publishedYear: { type: Number }
}, { timestamps: true });

bookSchema.index({ title: 'text', author: 'text', isbn: 'text' });
bookSchema.index({ category: 1 });

module.exports = mongoose.model('Book', bookSchema);
