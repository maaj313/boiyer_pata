import React, { useEffect, useState } from 'react';
import ReactDOM from 'react-dom/client';
import './styles.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

function AuthForm({ mode, onSuccess }) {
  const isRegistering = mode === 'register';
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '', address: '' });
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  function updateField(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      const response = await fetch(`${API_URL}/api/auth/${isRegistering ? 'register' : 'login'}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(isRegistering ? form : { email: form.email, password: form.password })
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Something went wrong. Please try again.');
      }

      onSuccess(data);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className="auth-form" onSubmit={handleSubmit}>
      {isRegistering && (
        <>
          <label>Name<input name="name" value={form.name} onChange={updateField} required /></label>
          <label>Phone <span className="optional">(optional)</span><input name="phone" value={form.phone} onChange={updateField} /></label>
          <label>Address <span className="optional">(optional)</span><input name="address" value={form.address} onChange={updateField} /></label>
        </>
      )}
      <label>Email<input name="email" type="email" value={form.email} onChange={updateField} required /></label>
      <label>Password<input name="password" type="password" value={form.password} onChange={updateField} required /></label>
      {error && <p className="form-error" role="alert">{error}</p>}
      <button type="submit" disabled={isSubmitting}>{isSubmitting ? 'Please wait…' : isRegistering ? 'Create account' : 'Log in'}</button>
    </form>
  );
}

function BookCard({ book, onSelect }) {
  return (
    <article className="book-card">
      {book.coverImage ? <img src={book.coverImage} alt={`Cover of ${book.title}`} /> : <div className="book-cover-placeholder">No cover</div>}
      <div className="book-card-content">
        <p className="book-genre">{book.genre}</p>
        <h2>{book.title}</h2>
        <p className="book-author">by {book.author}</p>
        <p className="book-copies">{book.availableCopies} available</p>
        <button type="button" onClick={() => onSelect(book._id)}>View details</button>
      </div>
    </article>
  );
}

function BooksPage({ onSelectBook }) {
  const [books, setBooks] = useState([]);
  const [search, setSearch] = useState('');
  const [genre, setGenre] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadBooks() {
      try {
        const response = await fetch(`${API_URL}/api/books?available=true`);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || 'Unable to load books.');
        }

        setBooks(data.books);
      } catch (requestError) {
        setError(requestError.message);
      } finally {
        setIsLoading(false);
      }
    }

    loadBooks();
  }, []);

  const genres = [...new Set(books.map((book) => book.genre))].sort();
  const visibleBooks = books.filter((book) => {
    const searchText = `${book.title} ${book.author}`.toLowerCase();
    return searchText.includes(search.toLowerCase()) && (!genre || book.genre === genre);
  });

  return (
    <section className="books-page" aria-labelledby="books-heading">
      <div className="books-header">
        <div>
          <p className="eyebrow">Explore the collection</p>
          <h1 id="books-heading">Books</h1>
        </div>
        <div className="book-filters">
          <input aria-label="Search books" placeholder="Search title or author" value={search} onChange={(event) => setSearch(event.target.value)} />
          <select aria-label="Filter by genre" value={genre} onChange={(event) => setGenre(event.target.value)}>
            <option value="">All genres</option>
            {genres.map((bookGenre) => <option key={bookGenre} value={bookGenre}>{bookGenre}</option>)}
          </select>
        </div>
      </div>
      {isLoading && <p className="status-message">Loading books…</p>}
      {error && <p className="form-error" role="alert">{error}</p>}
      {!isLoading && !error && (
        visibleBooks.length ? <div className="book-grid">{visibleBooks.map((book) => <BookCard key={book._id} book={book} onSelect={onSelectBook} />)}</div> : <p className="status-message">No available books match your search.</p>
      )}
    </section>
  );
}

function BookDetails({ bookId, onBack, user }) {
  const [book, setBook] = useState(null);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [isRequesting, setIsRequesting] = useState(false);

  useEffect(() => {
    async function loadBook() {
      try {
        const response = await fetch(`${API_URL}/api/books/${bookId}`);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || 'Unable to load the book.');
        }

        setBook(data.book);
      } catch (requestError) {
        setError(requestError.message);
      }
    }

    loadBook();
  }, [bookId]);

  async function handleRequestBook() {
    const token = localStorage.getItem('boiyer-pata-token');
    if (!user) {
      setMessage('Please log in to request a book.');
      return;
    }
    if (user.membershipStatus !== 'active') {
      setMessage('Active membership is required to request books.');
      return;
    }
    setError('');
    setMessage('');
    setIsRequesting(true);

    try {
      const response = await fetch(`${API_URL}/api/requests`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ bookId })
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Unable to request book.');
      }

      setMessage('Book requested successfully!');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsRequesting(false);
    }
  }

  if (error) {
    return <section className="details-page"><button className="back-button" type="button" onClick={onBack}>← Back to books</button><p className="form-error" role="alert">{error}</p></section>;
  }

  if (!book) {
    return <section className="details-page"><button className="back-button" type="button" onClick={onBack}>← Back to books</button><p className="status-message">Loading book details…</p></section>;
  }

  return (
    <section className="details-page" aria-labelledby="book-title">
      <button className="back-button" type="button" onClick={onBack}>← Back to books</button>
      <div className="book-details">
        {book.coverImage ? <img src={book.coverImage} alt={`Cover of ${book.title}`} /> : <div className="book-cover-placeholder">No cover</div>}
        <div>
          <p className="book-genre">{book.genre}</p>
          <h1 id="book-title">{book.title}</h1>
          <p className="book-author">by {book.author}</p>
          <p className="details-description">{book.description || 'No description is available yet.'}</p>
          <p className="book-copies">{book.availableCopies} of {book.totalCopies} copies available</p>
          <button type="button" onClick={handleRequestBook} disabled={isRequesting || book.availableCopies <= 0}>
            {isRequesting ? 'Requesting…' : 'Request Book'}
          </button>
          {error && <p className="form-error" role="alert">{error}</p>}
          {message && !error && <p className="success-message" role="status">{message}</p>}
        </div>
      </div>
    </section>
  );
}

function MembershipPage({ user, onUpdateUser, onNavigate }) {
  const [error, setError] = useState('');
  const [isActivating, setIsActivating] = useState(false);

  async function activateMembership() {
    const token = localStorage.getItem('boiyer-pata-token');
    setError('');
    setIsActivating(true);

    try {
      const response = await fetch(`${API_URL}/api/membership/activate`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Unable to activate membership.');
      }

      onUpdateUser(data.user);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsActivating(false);
    }
  }

  return (
    <section className="membership-page" aria-labelledby="membership-heading">
      <p className="eyebrow">A library that stays with you</p>
      <h2 id="membership-heading">Boiyer Pata Lifetime Membership</h2>
      <p className="membership-price">৳100 — One-time payment</p>
      <p className="details-description">Free book delivery and pickup</p>

      {!user && <div className="membership-action"><p>Please log in or register to become a member.</p><button type="button" onClick={() => onNavigate('login')}>Log in or register</button></div>}
      {user?.membershipStatus === 'active' && <div className="membership-active"><strong>Lifetime Member</strong><p>Your lifetime membership has been activated.</p></div>}
      {user && user.membershipStatus !== 'active' && <div className="membership-action"><button type="button" onClick={activateMembership} disabled={isActivating}>{isActivating ? 'Activating…' : 'Pay ৳100 & Become a Member'}</button></div>}
      {error && <p className="form-error" role="alert">{error}</p>}
    </section>
  );
}

function MyRequestsPage({ user, onNavigate }) {
  const [requests, setRequests] = useState([]);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadRequests() {
      const token = localStorage.getItem('boiyer-pata-token');
      try {
        const response = await fetch(`${API_URL}/api/requests/my`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || 'Unable to load requests.');
        }

        setRequests(data.requests);
      } catch (requestError) {
        setError(requestError.message);
      } finally {
        setIsLoading(false);
      }
    }

    loadRequests();
  }, []);

  function formatDate(dateString) {
    if (!dateString) return '—';
    return new Date(dateString).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
  }

  function getStatusClass(status) {
    return `status-${status}`;
  }

  if (!user) {
    return (
      <section className="requests-page">
        <p className="description">Please log in to view your requests.</p>
        <button type="button" onClick={() => onNavigate('login')}>Log in</button>
      </section>
    );
  }

  return (
    <section className="requests-page" aria-labelledby="requests-heading">
      <h2 id="requests-heading">My Requests</h2>
      {isLoading && <p className="status-message">Loading requests…</p>}
      {error && <p className="form-error" role="alert">{error}</p>}
      {!isLoading && !error && (
        requests.length ? (
          <div className="requests-list">
            {requests.map((req) => (
              <article key={req._id} className="request-card">
                <div className="request-info">
                  {req.book?.coverImage ? <img src={req.book.coverImage} alt={`Cover of ${req.book.title}`} /> : <div className="book-cover-placeholder small">No cover</div>}
                  <div>
                    <h3>{req.book?.title || 'Unknown Book'}</h3>
                    <p className="book-author">by {req.book?.author || 'Unknown Author'}</p>
                  </div>
                </div>
                <div className="request-status">
                  <p className={`status-badge ${getStatusClass(req.status)}`}>{req.status}</p>
                  <div className="request-dates">
                    <p><strong>Requested:</strong> {formatDate(req.requestedAt)}</p>
                    {req.borrowedAt && <p><strong>Borrowed:</strong> {formatDate(req.borrowedAt)}</p>}
                    {req.returnedAt && <p><strong>Returned:</strong> {formatDate(req.returnedAt)}</p>}
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <p className="status-message">You have no book requests yet.</p>
        )
      )}
    </section>
  );
}

function AdminRequestsPage({ user }) {
  const [requests, setRequests] = useState([]);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    async function loadRequests() {
      const token = localStorage.getItem('boiyer-pata-token');
      try {
        const response = await fetch(`${API_URL}/api/requests${statusFilter ? `?status=${statusFilter}` : ''}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || 'Unable to load requests.');
        }

        setRequests(data.requests);
      } catch (requestError) {
        setError(requestError.message);
      } finally {
        setIsLoading(false);
      }
    }

    loadRequests();
  }, [statusFilter]);

  async function updateStatus(requestId, newStatus) {
    const token = localStorage.getItem('boiyer-pata-token');
    setError('');
    setUpdatingId(requestId);

    try {
      const response = await fetch(`${API_URL}/api/requests/${requestId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ status: newStatus })
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Unable to update status.');
      }

      setRequests(prev => prev.map((req) => (req._id === requestId ? data.request : req)));
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setUpdatingId(null);
    }
  }

  function formatDate(dateString) {
    if (!dateString) return '—';
    return new Date(dateString).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
  }

  function getStatusClass(status) {
    return `status-${status}`;
  }

  if (!user || user.role !== 'admin') {
    return null;
  }

  return (
    <section className="admin-requests-page" aria-labelledby="admin-requests-heading">
      <div className="admin-header">
        <h2 id="admin-requests-heading">All Requests</h2>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} aria-label="Filter by status">
          <option value="">All statuses</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="borrowed">Borrowed</option>
          <option value="returned">Returned</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>
      {isLoading && <p className="status-message">Loading requests…</p>}
      {error && <p className="form-error" role="alert">{error}</p>}
      {!isLoading && !error && (
        requests.length ? (
          <div className="requests-table">
            <table>
              <thead>
                <tr>
                  <th>Book</th>
                  <th>User</th>
                  <th>Status</th>
                  <th>Requested</th>
                  <th>Borrowed</th>
                  <th>Returned</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {requests.map((req) => (
                  <tr key={req._id}>
                    <td>
                      <div className="request-book">
                        {req.book?.coverImage ? <img src={req.book.coverImage} alt="" /> : <div className="book-cover-placeholder small">No cover</div>}
                        <span>{req.book?.title || 'Unknown'}</span>
                      </div>
                    </td>
                    <td>{req.user?.name || 'Unknown'} ({req.user?.email || ''})</td>
                    <td><span className={`status-badge ${getStatusClass(req.status)}`}>{req.status}</span></td>
                    <td>{formatDate(req.requestedAt)}</td>
                    <td>{req.borrowedAt ? formatDate(req.borrowedAt) : '—'}</td>
                    <td>{req.returnedAt ? formatDate(req.returnedAt) : '—'}</td>
                    <td>
                      <div className="status-actions">
                        {req.status !== 'pending' && <button type="button" onClick={() => updateStatus(req._id, 'pending')} disabled={updatingId === req._id}>Pending</button>}
                        {req.status !== 'approved' && <button type="button" onClick={() => updateStatus(req._id, 'approved')} disabled={updatingId === req._id}>Approve</button>}
                        {req.status !== 'borrowed' && (req.status === 'pending' || req.status === 'approved') && <button type="button" onClick={() => updateStatus(req._id, 'borrowed')} disabled={updatingId === req._id}>Mark Borrowed</button>}
                        {req.status === 'borrowed' && <button type="button" onClick={() => updateStatus(req._id, 'returned')} disabled={updatingId === req._id}>Mark Returned</button>}
                        {req.status !== 'rejected' && <button type="button" onClick={() => updateStatus(req._id, 'rejected')} disabled={updatingId === req._id} className="reject-btn">Reject</button>}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="status-message">No requests found.</p>
        )
      )}
    </section>
  );
}

function App() {
  const [page, setPage] = useState('login');
  const [user, setUser] = useState(null);
  const [selectedBookId, setSelectedBookId] = useState(null);

  useEffect(() => {
    const savedUser = localStorage.getItem('boiyer-pata-user');
    const token = localStorage.getItem('boiyer-pata-token');
    if (savedUser && token) setUser(JSON.parse(savedUser));
  }, []);

  function handleAuthSuccess({ token, user: authenticatedUser }) {
    localStorage.setItem('boiyer-pata-token', token);
    localStorage.setItem('boiyer-pata-user', JSON.stringify(authenticatedUser));
    setUser(authenticatedUser);
  }

  function logout() {
    localStorage.removeItem('boiyer-pata-token');
    localStorage.removeItem('boiyer-pata-user');
    setUser(null);
    setPage('login');
  }

  function openBooks() {
    setSelectedBookId(null);
    setPage('books');
  }

  function updateUser(updatedUser) {
    localStorage.setItem('boiyer-pata-user', JSON.stringify(updatedUser));
    setUser(updatedUser);
  }

  return (
    <main className="page">
      <section className={`welcome-card ${page === 'books' || page === 'my-requests' || page === 'admin-requests' ? 'catalog-card' : ''}`} aria-labelledby="page-title">
        <header className="site-header">
          <div>
            <p className="eyebrow">Book lending made simple</p>
            <h1 id="page-title">Boiyer Pata</h1>
          </div>
          <nav className="site-nav" aria-label="Main navigation">
            <button className={page === 'books' ? 'nav-link active' : 'nav-link'} type="button" onClick={openBooks}>Books</button>
            <button className={page === 'membership' ? 'nav-link active' : 'nav-link'} type="button" onClick={() => setPage('membership')}>Membership</button>
            {user && <button className={page === 'my-requests' ? 'nav-link active' : 'nav-link'} type="button" onClick={() => setPage('my-requests')}>My Requests</button>}
            {user?.role === 'admin' && <button className={page === 'admin-requests' ? 'nav-link active' : 'nav-link'} type="button" onClick={() => setPage('admin-requests')}>Admin Requests</button>}
            {!user && <button className={page !== 'books' && page !== 'membership' && page !== 'my-requests' && page !== 'admin-requests' ? 'nav-link active' : 'nav-link'} type="button" onClick={() => setPage('login')}>Account</button>}
            {user && <button className="nav-link" type="button" onClick={logout}>Log out</button>}
          </nav>
        </header>

        {page === 'books' && (selectedBookId ? <BookDetails bookId={selectedBookId} onBack={() => setSelectedBookId(null)} user={user} /> : <BooksPage onSelectBook={setSelectedBookId} />)}
        {page === 'membership' && <MembershipPage user={user} onUpdateUser={updateUser} onNavigate={setPage} />}
        {page === 'my-requests' && <MyRequestsPage user={user} onNavigate={setPage} />}
        {page === 'admin-requests' && <AdminRequestsPage user={user} />}
        {page !== 'books' && page !== 'membership' && page !== 'my-requests' && page !== 'admin-requests' && user && <div className="account-panel"><p className="description">Welcome back, <strong>{user.name}</strong>.</p><button type="button" onClick={logout}>Log out</button></div>}
        {page !== 'books' && page !== 'membership' && page !== 'my-requests' && page !== 'admin-requests' && !user && <>
          <p className="description">{page === 'register' ? 'Create your account to get started.' : 'Log in to your account.'}</p>
          <nav className="auth-nav" aria-label="Authentication">
            <button className={page === 'login' ? 'nav-link active' : 'nav-link'} type="button" onClick={() => setPage('login')}>Log in</button>
            <button className={page === 'register' ? 'nav-link active' : 'nav-link'} type="button" onClick={() => setPage('register')}>Register</button>
          </nav>
          <AuthForm mode={page} onSuccess={handleAuthSuccess} />
        </>}
      </section>
    </main>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<React.StrictMode><App /></React.StrictMode>);
