import dotenv from 'dotenv';
import mongoose from 'mongoose';
import Book from './models/Book.js';

dotenv.config();

const books = [
  { title: 'Pather Panchali', author: 'Bibhutibhushan Bandyopadhyay', genre: 'Classic', description: 'A coming-of-age story set in rural Bengal.', coverImage: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=500&q=80', totalCopies: 4, availableCopies: 3 },
  { title: 'The Alchemist', author: 'Paulo Coelho', genre: 'Fiction', description: 'A shepherd follows a dream across the desert.', coverImage: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=500&q=80', totalCopies: 5, availableCopies: 5 },
  { title: 'Pride and Prejudice', author: 'Jane Austen', genre: 'Romance', description: 'A witty novel of love, family, and first impressions.', coverImage: 'https://images.unsplash.com/photo-1511108690759-009324a90311?auto=format&fit=crop&w=500&q=80', totalCopies: 3, availableCopies: 2 },
  { title: 'The Hobbit', author: 'J. R. R. Tolkien', genre: 'Fantasy', description: 'Bilbo Baggins joins an unexpected adventure.', coverImage: 'https://images.unsplash.com/photo-1629992101753-56d196c8aabb?auto=format&fit=crop&w=500&q=80', totalCopies: 4, availableCopies: 4 },
  { title: 'Dune', author: 'Frank Herbert', genre: 'Science Fiction', description: 'A sweeping tale of politics and survival on Arrakis.', coverImage: 'https://images.unsplash.com/photo-1532012197267-da84d127e765?auto=format&fit=crop&w=500&q=80', totalCopies: 3, availableCopies: 1 },
  { title: 'The Silent Patient', author: 'Alex Michaelides', genre: 'Mystery', description: 'A psychotherapist investigates a shocking silence.', coverImage: 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&w=500&q=80', totalCopies: 2, availableCopies: 2 },
  { title: 'Sapiens', author: 'Yuval Noah Harari', genre: 'History', description: 'A brief history of humankind.', coverImage: 'https://images.unsplash.com/photo-1455885666463-99154bf6f87b?auto=format&fit=crop&w=500&q=80', totalCopies: 4, availableCopies: 3 },
  { title: 'Atomic Habits', author: 'James Clear', genre: 'Self Help', description: 'Practical guidance for building better habits.', coverImage: 'https://images.unsplash.com/photo-1495446815901-a7297e633e8d?auto=format&fit=crop&w=500&q=80', totalCopies: 5, availableCopies: 5 },
  { title: 'The Kite Runner', author: 'Khaled Hosseini', genre: 'Drama', description: 'A story of friendship, guilt, and redemption.', coverImage: 'https://images.unsplash.com/photo-1519682337058-a94d519337bc?auto=format&fit=crop&w=500&q=80', totalCopies: 3, availableCopies: 2 },
  { title: 'Gone Girl', author: 'Gillian Flynn', genre: 'Thriller', description: 'A tense mystery surrounding a missing wife.', coverImage: 'https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=500&q=80', totalCopies: 2, availableCopies: 1 },
  { title: 'A Brief History of Time', author: 'Stephen Hawking', genre: 'Science', description: 'An accessible exploration of space and time.', coverImage: 'https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?auto=format&fit=crop&w=500&q=80', totalCopies: 3, availableCopies: 3 },
  { title: 'The Book Thief', author: 'Markus Zusak', genre: 'Historical Fiction', description: 'A young girl finds comfort in books during wartime.', coverImage: 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&w=500&q=80', totalCopies: 4, availableCopies: 4 },
  { title: 'Norwegian Wood', author: 'Haruki Murakami', genre: 'Literary Fiction', description: 'A reflective story of memory and loss.', coverImage: 'https://images.unsplash.com/photo-1526243741027-444d633d7365?auto=format&fit=crop&w=500&q=80', totalCopies: 3, availableCopies: 2 }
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
