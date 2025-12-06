const Borrowing = require('./model-Borrowing');
const Book = require('./model-Book');
const User = require('./model-User');

// @desc    Get all borrowings
// @route   GET /api/borrowings
// @access  Private
const getBorrowings = async (req, res) => {
  try {
    let query = {};

    // Filter by user if not admin/librarian/teacher
    if (req.user.role === 'Student') {
      query.user = req.user._id;
    } else if (req.user.role === 'Teacher') {
      // Teachers can see all borrowings (for monitoring students)
      // No filter applied
    }

    const borrowings = await Borrowing.find(query)
      .populate('user', 'name email')
      .populate('book', 'title author isbn')
      .sort({ borrowDate: -1 });

    res.json(borrowings);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get single borrowing
// @route   GET /api/borrowings/:id
// @access  Private
const getBorrowing = async (req, res) => {
  try {
    const borrowing = await Borrowing.findById(req.params.id)
      .populate('user', 'name email')
      .populate('book', 'title author isbn');

    if (!borrowing) {
      return res.status(404).json({ message: 'Borrowing not found' });
    }

    // Check permissions
    if (req.user.role !== 'Admin' && req.user.role !== 'Librarian' && borrowing.user._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    res.json(borrowing);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Borrow a book
// @route   POST /api/borrowings
// @access  Private
const borrowBook = async (req, res) => {
  const { bookId } = req.body;

  try {
    const book = await Book.findById(bookId);
    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }

    if (book.availableQuantity <= 0) {
      return res.status(400).json({ message: 'Book not available' });
    }

    // Check if user already has this book borrowed
    const existingBorrowing = await Borrowing.findOne({
      user: req.user._id,
      book: bookId,
      status: 'borrowed'
    });

    if (existingBorrowing) {
      return res.status(400).json({ message: 'You already have this book borrowed' });
    }

    // Calculate due date based on user role
    const dueDate = new Date();
    let daysToAdd = 14; // Default for Student

    switch (req.user.role) {
      case 'Student':
        daysToAdd = 14;
        break;
      case 'Teacher':
        daysToAdd = 30;
        break;
      case 'Librarian':
        daysToAdd = 60;
        break;
      case 'Admin':
        daysToAdd = 30;
        break;
      default:
        daysToAdd = 14;
    }

    dueDate.setDate(dueDate.getDate() + daysToAdd);

    const borrowing = await Borrowing.create({
      user: req.user._id,
      book: bookId,
      dueDate,
    });

    // Update book availability
    book.availableQuantity -= 1;
    await book.save();

    // Emit real-time update
    global.io.emit('bookUpdated', {
      bookId: book._id,
      availableQuantity: book.availableQuantity,
      action: 'borrowed'
    });

    const populatedBorrowing = await Borrowing.findById(borrowing._id)
      .populate('user', 'name email')
      .populate('book', 'title author isbn');

    res.status(201).json(populatedBorrowing);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Return a book
// @route   PUT /api/borrowings/:id/return
// @access  Private
const returnBook = async (req, res) => {
  try {
    const borrowing = await Borrowing.findById(req.params.id);

    if (!borrowing) {
      return res.status(404).json({ message: 'Borrowing not found' });
    }

    // Check permissions
    if (req.user.role !== 'Admin' && req.user.role !== 'Librarian' && borrowing.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    if (borrowing.status === 'returned') {
      return res.status(400).json({ message: 'Book already returned' });
    }

    // Calculate fine
    const today = new Date();
    let fine = 0;
    if (today > borrowing.dueDate) {
      const daysOverdue = Math.ceil((today - borrowing.dueDate) / (1000 * 60 * 60 * 24));
      fine = daysOverdue * 1; // $1 per day
    }

    borrowing.returnDate = today;
    borrowing.fine = fine;
    borrowing.status = 'returned';
    await borrowing.save();

    // Update book availability
    const book = await Book.findById(borrowing.book);
    book.availableQuantity += 1;
    await book.save();

    // Emit real-time update
    global.io.emit('bookUpdated', {
      bookId: book._id,
      availableQuantity: book.availableQuantity,
      action: 'returned'
    });

    const populatedBorrowing = await Borrowing.findById(borrowing._id)
      .populate('user', 'name email')
      .populate('book', 'title author isbn');

    res.json(populatedBorrowing);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  getBorrowings,
  getBorrowing,
  borrowBook,
  returnBook,
};