const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  author: {
    type: String,
    required: true,
    trim: true
  },
  isbn: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  genre: {
    type: String,
    required: true,
    trim: true
  },
  quantity: {
    type: Number,
    required: true,
    min: 0
  },
  availableQuantity: {
    type: Number,
    required: true,
    min: 0
  },
  description: {
    type: String,
    trim: true
  },
  publishedYear: {
    type: Number
  },
  publisher: {
    type: String,
    trim: true
  }
}, {
  timestamps: true
});

// Virtual for availability
bookSchema.virtual('isAvailable').get(function() {
  return this.availableQuantity > 0;
});

module.exports = mongoose.model('Book', bookSchema);