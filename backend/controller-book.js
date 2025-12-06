const Book = require('./model-Book');

// @desc    Get all books
// @route   GET /api/books
// @access  Private
const getBooks = async (req, res) => {
  try {
    const { search, genre, available } = req.query;
    let query = {};

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { author: { $regex: search, $options: 'i' } },
        { isbn: { $regex: search, $options: 'i' } },
      ];
    }

    if (genre) {
      query.genre = { $regex: genre, $options: 'i' };
    }

    if (available === 'true') {
      query.availableQuantity = { $gt: 0 };
    }

    const books = await Book.find(query).sort({ title: 1 });
    res.json(books);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get single book
// @route   GET /api/books/:id
// @access  Private
const getBook = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);

    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }

    res.json(book);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Create a book
// @route   POST /api/books
// @access  Private/Admin, Librarian, Teacher
const createBook = async (req, res) => {
  const { title, author, isbn, genre, quantity, description, publishedYear, publisher } = req.body;

  try {
    const bookExists = await Book.findOne({ isbn });
    if (bookExists) {
      return res.status(400).json({ message: 'Book with this ISBN already exists' });
    }

    const book = await Book.create({
      title,
      author,
      isbn,
      genre,
      quantity,
      availableQuantity: quantity,
      description,
      publishedYear,
      publisher,
    });

    // Emit real-time update
    global.io.emit('bookAdded', book);

    res.status(201).json(book);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Update book
// @route   PUT /api/books/:id
// @access  Private/Admin, Librarian, Teacher
const updateBook = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);

    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }

    // If quantity is being updated, adjust availableQuantity accordingly
    if (req.body.quantity !== undefined) {
      const quantityDiff = req.body.quantity - book.quantity;
      req.body.availableQuantity = book.availableQuantity + quantityDiff;
    }

    const updatedBook = await Book.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    // Emit real-time update
    global.io.emit('bookUpdated', updatedBook);

    res.json(updatedBook);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Delete book
// @route   DELETE /api/books/:id
// @access  Private/Admin, Librarian
const deleteBook = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);

    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }

    await Book.findByIdAndDelete(req.params.id);

    // Emit real-time update
    global.io.emit('bookDeleted', req.params.id);

    res.json({ message: 'Book removed' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  getBooks,
  getBook,
  createBook,
  updateBook,
  deleteBook,
};