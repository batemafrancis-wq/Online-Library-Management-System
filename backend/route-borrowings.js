const express = require('express');
const {
  getBorrowings,
  getBorrowing,
  borrowBook,
  returnBook,
} = require('./controller-borrowing');

const { protect, authorize } = require('./auth-middleware');

const router = express.Router();

router
  .route('/')
  .get(protect, getBorrowings)
  .post(protect, borrowBook);

router
  .route('/:id')
  .get(protect, getBorrowing);

router
  .route('/:id/return')
  .put(protect, returnBook);

module.exports = router;