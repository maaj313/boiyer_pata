# Boiyer Pata

## A Web-Based Digital Book Lending System

**Boiyer Pata** is a web-based digital book lending system designed to make book borrowing simple for users. The platform allows visitors to explore a collection of books, create accounts, become lifetime members, request books, track their requests, enjoy lifetime free shipping, and read books. Administrators can manage books and process borrowing requests from a dedicated admin interface.

## Live Demo

🌐 **Live Website:**  
Current: https://boiyerpata.com/
Previous: https://boiyer-pata.vercel.app/

## GitHub Repository

💻 **Source Code:**  
https://github.com/maaj313/boiyer_pata

---

## Main Features

### User Features

- **User Registration and Login**  
  Users can create an account and securely log in using password hashing and JWT-based authentication.

- **Book Catalog**  
  Users can browse available books from different genres.

- **Search and Filter**  
  Books can be searched by title or author and filtered by genre.

- **Book Details**  
  Each book has a dedicated details page showing its cover, author, genre, description, and availability.

- **Lifetime Membership**  
  Users can become Boiyer Pata members with a one-time **৳100 lifetime membership**.

- **Book Request**  
  Active members can request available books.

- **Request Tracking**  
  Users can view and track their borrowing requests from the **My Requests** section.

- **Borrowing and Return Tracking**  
  Book requests can move through different statuses such as pending, approved, borrowed, returned, and rejected.

### Admin Features

- **Book Management**  
  Administrators can add, update, and delete books.

- **Request Management**  
  Administrators can view all book requests and manage their status.

- **Borrow and Return Processing**  
  Administrators can approve requests, mark books as borrowed, reject requests, and process returned books.

- **Availability Tracking**  
  Available book copies are automatically updated when books are borrowed and returned.

---

## Technology Stack

### Frontend

- React
- Vite
- JavaScript
- CSS

### Backend

- Node.js
- Express.js
- Mongoose

### Database

- MongoDB Atlas

### Authentication

- bcryptjs
- JSON Web Token (JWT)

### Development and Deployment

- Git
- GitHub
- Vercel

---

## Project Structure

```text
boiyer_pata/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── main.jsx
│   │   └── styles.css
│   ├── package.json
│   └── package-lock.json
│
├── backend/
│   ├── models/
│   │   ├── User.js
│   │   ├── Book.js
│   │   └── BorrowRequest.js
│   ├── server.js
│   ├── seedBooks.js
│   ├── package.json
│   └── package-lock.json
│
├── .gitignore
└── README.md
