import dotenv from 'dotenv';
import mongoose from 'mongoose';
import Book from './models/Book.js';

dotenv.config();

const books = [
  { title: 'Pather Panchali', author: 'Bibhutibhushan Bandyopadhyay', genre: 'Classic', description: 'A coming-of-age story set in rural Bengal.', coverImage: 'https://covers.openlibrary.org/b/isbn/9780143030096-L.jpg', totalCopies: 4, availableCopies: 3 },
  { title: 'The Alchemist', author: 'Paulo Coelho', genre: 'Fiction', description: 'A shepherd follows a dream across the desert.', coverImage: 'https://covers.openlibrary.org/b/isbn/9780062315007-L.jpg', totalCopies: 5, availableCopies: 5 },
  { title: 'Pride and Prejudice', author: 'Jane Austen', genre: 'Romance', description: 'A witty novel of love, family, and first impressions.', coverImage: 'https://covers.openlibrary.org/b/isbn/9780141439518-L.jpg', totalCopies: 3, availableCopies: 2 },
  { title: 'The Hobbit', author: 'J. R. R. Tolkien', genre: 'Fantasy', description: 'Bilbo Baggins joins an unexpected adventure.', coverImage: 'https://covers.openlibrary.org/b/isbn/9780547928227-L.jpg', totalCopies: 4, availableCopies: 4 },
  { title: 'Dune', author: 'Frank Herbert', genre: 'Science Fiction', description: 'A sweeping tale of politics and survival on Arrakis.', coverImage: 'https://covers.openlibrary.org/b/isbn/9780441172719-L.jpg', totalCopies: 3, availableCopies: 1 },
  { title: 'The Silent Patient', author: 'Alex Michaelides', genre: 'Mystery', description: 'A psychotherapist investigates a shocking silence.', coverImage: 'https://covers.openlibrary.org/b/isbn/9781250301697-L.jpg', totalCopies: 2, availableCopies: 2 },
  { title: 'Sapiens', author: 'Yuval Noah Harari', genre: 'History', description: 'A brief history of humankind.', coverImage: 'https://covers.openlibrary.org/b/isbn/9780062316097-L.jpg', totalCopies: 4, availableCopies: 3 },
  { title: 'Atomic Habits', author: 'James Clear', genre: 'Self Help', description: 'Practical guidance for building better habits.', coverImage: 'https://covers.openlibrary.org/b/isbn/9780735211292-L.jpg', totalCopies: 5, availableCopies: 5 },
  { title: 'The Kite Runner', author: 'Khaled Hosseini', genre: 'Drama', description: 'A story of friendship, guilt, and redemption.', coverImage: 'https://covers.openlibrary.org/b/isbn/9781594631931-L.jpg', totalCopies: 3, availableCopies: 2 },
  { title: 'Gone Girl', author: 'Gillian Flynn', genre: 'Thriller', description: 'A tense mystery surrounding a missing wife.', coverImage: 'https://covers.openlibrary.org/b/isbn/9780307588371-L.jpg', totalCopies: 2, availableCopies: 1 },
  { title: 'A Brief History of Time', author: 'Stephen Hawking', genre: 'Science', description: 'An accessible exploration of space and time.', coverImage: 'https://covers.openlibrary.org/b/isbn/9780553380163-L.jpg', totalCopies: 3, availableCopies: 3 },
  { title: 'The Book Thief', author: 'Markus Zusak', genre: 'Historical Fiction', description: 'A young girl finds comfort in books during wartime.', coverImage: 'https://covers.openlibrary.org/b/isbn/9780375842207-L.jpg', totalCopies: 4, availableCopies: 4 },
  { title: 'Norwegian Wood', author: 'Haruki Murakami', genre: 'Literary Fiction', description: 'A reflective story of memory and loss.', coverImage: 'https://covers.openlibrary.org/b/isbn/9780375704024-L.jpg', totalCopies: 3, availableCopies: 2 }
];

async function seedBooks() {
  if (!process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI is required to seed books.');
  }

  await mongoose.connect(process.env.MONGODB_URI);
  await Book.deleteMany({});
  await Book.insertMany(books);
  console.log(`Seeded ${books.length} books.`);
}

seedBooks()
  .catch((error) => {
    console.error(`Unable to seed books: ${error.message}`);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
