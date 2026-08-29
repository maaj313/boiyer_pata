import bcrypt from 'bcryptjs';
import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import Book from './models/Book.js';
import User from './models/User.js';
import BorrowRequest from './models/BorrowRequest.js';

dotenv.config();

const app = express();
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

function getSafeUser(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    phone: user.phone,
    address: user.address,
    role: user.role,
    membershipStatus: user.membershipStatus,
    membershipDate: user.membershipDate
  };
}

function createToken(userId) {
  return jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: '7d' });
}

function requireJwtSecret(request, response, next) {
  if (!process.env.JWT_SECRET) {
    return response.status(500).json({ message: 'JWT_SECRET is not configured.' });
  }

  next();
}

async function requireAuth(request, response, next) {
  const authorization = request.headers.authorization;

  if (!authorization?.startsWith('Bearer ')) {
    return response.status(401).json({ message: 'Authentication is required.' });
  }

  try {
    const token = authorization.slice(7);
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    request.userId = payload.userId;
    next();
  } catch (error) {
    response.status(401).json({ message: 'Invalid or expired token.' });
  }
}

async function requireAdmin(request, response, next) {
  const user = await User.findById(request.userId);

  if (!user || user.role !== 'admin') {
    return response.status(403).json({ message: 'Administrator access is required.' });
  }

  next();
}

function hasValidCopies(totalCopies, availableCopies) {
  return Number.isInteger(totalCopies)
    && Number.isInteger(availableCopies)
    && totalCopies >= 0
    && availableCopies >= 0
    && availableCopies <= totalCopies;
}

async function checkDatabaseConnection() {
  if (mongoose.connection.readyState !== 1) {
    return false;
  }

  try {
    await mongoose.connection.db.admin().ping();
    return true;
  } catch (error) {
    return false;
  }
}

app.get('/api/health', async (request, response) => {
  const databaseConnected = await checkDatabaseConnection();

  response.status(200).json({
    status: 'ok',
    message: 'Boiyer Pata API is running.',
    database: databaseConnected ? 'connected' : 'disconnected'
  });
});

app.get('/api/books', async (request, response) => {
  const { search = '', genre = '', available } = request.query;
  const filter = {};

  if (search.trim()) {
    const searchExpression = new RegExp(search.trim(), 'i');
    filter.$or = [{ title: searchExpression }, { author: searchExpression }];
  }

  if (genre.trim()) {
    filter.genre = new RegExp(`^${genre.trim()}$`, 'i');
  }

  if (available === 'true') {
    filter.availableCopies = { $gt: 0 };
  }

  try {
    const books = await Book.find(filter).sort({ title: 1 });
    response.status(200).json({ books });
  } catch (error) {
    response.status(500).json({ message: 'Unable to load books.' });
  }
});

app.get('/api/books/:id', async (request, response) => {
  if (!mongoose.isValidObjectId(request.params.id)) {
    return response.status(400).json({ message: 'Invalid book ID.' });
  }

  try {
    const book = await Book.findById(request.params.id);

    if (!book) {
      return response.status(404).json({ message: 'Book not found.' });
    }

    response.status(200).json({ book });
  } catch (error) {
    response.status(500).json({ message: 'Unable to load the book.' });
  }
});

app.post('/api/books', requireJwtSecret, requireAuth, requireAdmin, async (request, response) => {
  const { title, author, genre, description, coverImage, totalCopies, availableCopies } = request.body;
  const resolvedAvailableCopies = availableCopies ?? totalCopies;

  if (!title?.trim() || !author?.trim() || !genre?.trim() || !hasValidCopies(totalCopies, resolvedAvailableCopies)) {
    return response.status(400).json({ message: 'Title, author, genre, and non-negative copy counts are required.' });
  }

  try {
    const book = await Book.create({
      title: title.trim(),
      author: author.trim(),
      genre: genre.trim(),
      description: description?.trim(),
      coverImage: coverImage?.trim(),
      totalCopies,
      availableCopies: resolvedAvailableCopies
    });

    response.status(201).json({ book });
  } catch (error) {
    response.status(500).json({ message: 'Unable to create the book.' });
  }
});

app.put('/api/books/:id', requireJwtSecret, requireAuth, requireAdmin, async (request, response) => {
  if (!mongoose.isValidObjectId(request.params.id)) {
    return response.status(400).json({ message: 'Invalid book ID.' });
  }

  try {
    const book = await Book.findById(request.params.id);

    if (!book) {
      return response.status(404).json({ message: 'Book not found.' });
    }

    const fields = ['title', 'author', 'genre', 'description', 'coverImage', 'totalCopies', 'availableCopies'];
    fields.forEach((field) => {
      if (request.body[field] !== undefined) {
        book[field] = typeof request.body[field] === 'string' ? request.body[field].trim() : request.body[field];
      }
    });

    if (!book.title || !book.author || !book.genre || !hasValidCopies(book.totalCopies, book.availableCopies)) {
      return response.status(400).json({ message: 'Title, author, genre, and valid non-negative copy counts are required.' });
    }

    await book.save();
    response.status(200).json({ book });
  } catch (error) {
    response.status(500).json({ message: 'Unable to update the book.' });
  }
});

app.delete('/api/books/:id', requireJwtSecret, requireAuth, requireAdmin, async (request, response) => {
  if (!mongoose.isValidObjectId(request.params.id)) {
    return response.status(400).json({ message: 'Invalid book ID.' });
  }

  try {
    const book = await Book.findByIdAndDelete(request.params.id);

    if (!book) {
      return response.status(404).json({ message: 'Book not found.' });
    }

    response.status(200).json({ message: 'Book deleted.' });
  } catch (error) {
    response.status(500).json({ message: 'Unable to delete the book.' });
  }
});

app.post('/api/auth/register', requireJwtSecret, async (request, response) => {
  const { name, email, password, phone, address } = request.body;

  if (!name?.trim() || !email?.trim() || !password) {
    return response.status(400).json({ message: 'Name, email, and password are required.' });
  }

  const normalizedEmail = email.trim().toLowerCase();
  const existingUser = await User.findOne({ email: normalizedEmail });

  if (existingUser) {
    return response.status(409).json({ message: 'An account with this email already exists.' });
  }

  const hashedPassword = await bcrypt.hash(password, 12);
  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    password: hashedPassword,
    phone: phone?.trim(),
    address: address?.trim()
  });

  response.status(201).json({ token: createToken(user._id), user: getSafeUser(user) });
});

app.post('/api/auth/login', requireJwtSecret, async (request, response) => {
  const { email, password } = request.body;

  if (!email?.trim() || !password) {
    return response.status(400).json({ message: 'Email and password are required.' });
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+password');
  const passwordMatches = user && (await bcrypt.compare(password, user.password));

  if (!passwordMatches) {
    return response.status(401).json({ message: 'Invalid email or password.' });
  }

  response.status(200).json({ token: createToken(user._id), user: getSafeUser(user) });
});

app.post('/api/membership/activate', requireJwtSecret, requireAuth, async (request, response) => {
  try {
    const user = await User.findById(request.userId);

    if (!user) {
      return response.status(404).json({ message: 'User not found.' });
    }

    if (user.membershipStatus === 'active') {
      return response.status(409).json({ message: 'Your lifetime membership is already active.' });
    }

    user.membershipStatus = 'active';
    user.membershipDate = new Date();
    await user.save();

    response.status(200).json({ user: getSafeUser(user) });
  } catch (error) {
    response.status(500).json({ message: 'Unable to activate membership.' });
  }
});

function hasActiveRequestForBook(userId, bookId, excludeRequestId = null) {
  const query = {
    user: userId,
    book: bookId,
    status: { $in: ['pending', 'approved', 'borrowed'] }
  };
  if (excludeRequestId) {
    query._id = { $ne: excludeRequestId };
  }
  return BorrowRequest.exists(query);
}

app.post('/api/requests', requireJwtSecret, requireAuth, async (request, response) => {
  const { bookId } = request.body;

  if (!bookId || !mongoose.isValidObjectId(bookId)) {
    return response.status(400).json({ message: 'Valid bookId is required.' });
  }

  try {
    const user = await User.findById(request.userId);
    if (!user) {
      return response.status(404).json({ message: 'User not found.' });
    }

    if (user.membershipStatus !== 'active') {
      return response.status(403).json({ message: 'Active membership is required to request books.' });
    }

    const book = await Book.findById(bookId);
    if (!book) {
      return response.status(404).json({ message: 'Book not found.' });
    }

    if (book.availableCopies <= 0) {
      return response.status(409).json({ message: 'No copies available for this book.' });
    }

    const existingRequest = await hasActiveRequestForBook(request.userId, bookId);
    if (existingRequest) {
      return response.status(409).json({ message: 'You already have an active request or loan for this book.' });
    }

    const borrowRequest = await BorrowRequest.create({
      user: request.userId,
      book: bookId,
      status: 'pending'
    });

    await borrowRequest.populate('book', 'title author genre coverImage');
    response.status(201).json({ request: borrowRequest });
  } catch (error) {
    response.status(500).json({ message: 'Unable to create request.' });
  }
});

app.get('/api/requests/my', requireJwtSecret, requireAuth, async (request, response) => {
  try {
    const requests = await BorrowRequest.find({ user: request.userId })
      .populate('book', 'title author genre coverImage')
      .sort({ requestedAt: -1 });
    response.status(200).json({ requests });
  } catch (error) {
    response.status(500).json({ message: 'Unable to load requests.' });
  }
});

app.get('/api/requests', requireJwtSecret, requireAuth, requireAdmin, async (request, response) => {
  try {
    const { status } = request.query;
    const filter = {};
    if (status && ['pending', 'approved', 'borrowed', 'returned', 'rejected'].includes(status)) {
      filter.status = status;
    }
    const requests = await BorrowRequest.find(filter)
      .populate('user', 'name email phone')
      .populate('book', 'title author genre coverImage')
      .sort({ requestedAt: -1 });
    response.status(200).json({ requests });
  } catch (error) {
    response.status(500).json({ message: 'Unable to load requests.' });
  }
});

app.patch('/api/requests/:id/status', requireJwtSecret, requireAuth, requireAdmin, async (request, response) => {
  if (!mongoose.isValidObjectId(request.params.id)) {
    return response.status(400).json({ message: 'Invalid request ID.' });
  }

  const { status } = request.body;
  const validStatuses = ['pending', 'approved', 'borrowed', 'returned', 'rejected'];
  if (!status || !validStatuses.includes(status)) {
    return response.status(400).json({ message: 'Valid status is required.' });
  }

  const allowedTransitions = {
    pending: ['approved', 'rejected'],
    approved: ['borrowed', 'rejected'],
    borrowed: ['returned'],
    returned: [],
    rejected: []
  };

  try {
    const borrowRequest = await BorrowRequest.findById(request.params.id).populate('book');
    if (!borrowRequest) {
      return response.status(404).json({ message: 'Request not found.' });
    }

    const currentStatus = borrowRequest.status;
    if (currentStatus === status) {
      return response.status(200).json({ request: borrowRequest });
    }

    if (!allowedTransitions[currentStatus]?.includes(status)) {
      return response.status(400).json({
        message: `Invalid status transition from '${currentStatus}' to '${status}'.`
      });
    }

    const book = borrowRequest.book;
    if (!book) {
      return response.status(404).json({ message: 'Associated book not found.' });
    }

    let updatedBook;
    const now = new Date();

    if (currentStatus === 'approved' && status === 'borrowed') {
      updatedBook = await Book.findOneAndUpdate(
        { _id: book._id, availableCopies: { $gt: 0 } },
        { $inc: { availableCopies: -1 } },
        { new: true }
      );
      if (!updatedBook) {
        return response.status(409).json({ message: 'No copies available to borrow.' });
      }
      borrowRequest.borrowedAt = now;
    } else if (currentStatus === 'borrowed' && status === 'returned') {
      updatedBook = await Book.findOneAndUpdate(
        { _id: book._id },
        { $inc: { availableCopies: 1 } },
        { new: true }
      );
      borrowRequest.returnedAt = now;
    } else if (currentStatus === 'borrowed' && status === 'rejected') {
      updatedBook = await Book.findOneAndUpdate(
        { _id: book._id },
        { $inc: { availableCopies: 1 } },
        { new: true }
      );
    } else if (currentStatus === 'pending' && status === 'rejected') {
      // No copy change needed
    } else if (currentStatus === 'approved' && status === 'rejected') {
      // No copy change needed (copy was not decremented yet)
    } else if (currentStatus === 'pending' && status === 'approved') {
      // No copy change needed
    }

    borrowRequest.status = status;
    await borrowRequest.save();

    if (updatedBook) {
      await borrowRequest.populate('book', 'title author genre coverImage');
    } else {
      await borrowRequest.populate('book', 'title author genre coverImage');
    }
    await borrowRequest.populate('user', 'name email phone');
    response.status(200).json({ request: borrowRequest });
  } catch (error) {
    response.status(500).json({ message: 'Unable to update request status.' });
  }
});

app.get('/api/auth/me', requireJwtSecret, requireAuth, async (request, response) => {
  const user = await User.findById(request.userId);

  if (!user) {
    return response.status(404).json({ message: 'User not found.' });
  }

  response.status(200).json({ user: getSafeUser(user) });
});

async function connectToDatabase() {
  if (!process.env.MONGODB_URI) {
    console.warn('MongoDB is not configured. Set MONGODB_URI in backend/.env to connect to a database.');
    return;
  }

  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB.');
  } catch (error) {
    console.error(`MongoDB connection failed: ${error.message}`);
  }
}

app.listen(port, () => {
  console.log(`Boiyer Pata API is running at http://localhost:${port}`);
});

connectToDatabase();
