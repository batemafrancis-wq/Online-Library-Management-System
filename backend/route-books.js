const express = require('express');
const {
  getBooks,
  getBook,
  createBook,
  updateBook,
  deleteBook,
} = require('./controller-book');

const { protect, authorize } = require('./auth-middleware');

const router = express.Router();

router
  .route('/')
  .get(protect, getBooks)
  .post(protect, authorize('Admin', 'Librarian', 'Teacher'), createBook);

router
  .route('/:id')
  .get(protect, getBook)
  .put(protect, authorize('Admin', 'Librarian', 'Teacher'), updateBook)
  .delete(protect, authorize('Admin', 'Librarian'), deleteBook);

module.exports = router;