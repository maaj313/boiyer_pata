import React, { useEffect, useState, useRef, useCallback } from 'react';
import ReactDOM from 'react-dom/client';
import './styles.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
const LOGO_URL = '/boiyer_pata_logo.png';

function AuthForm({ mode, onSuccess, onNavigate }) {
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
    <div className="auth-container">
      <div className="auth-header">
        <h1>{isRegistering ? 'Create your account' : 'Welcome back'}</h1>
        <p className="description">{isRegistering ? 'Join Boiyer Pata and start borrowing books today.' : 'Log in to access your library account.'}</p>
      </div>
      <form className="auth-form" onSubmit={handleSubmit}>
        {isRegistering && (
          <>
            <label>
              <span>Full Name</span>
              <input name="name" value={form.name} onChange={updateField} required autoComplete="name" placeholder="Enter your full name" />
            </label>
            <label>
              <span>Phone <span className="optional">(optional)</span></span>
              <input name="phone" value={form.phone} onChange={updateField} autoComplete="tel" placeholder="Enter phone number" />
            </label>
            <label>
              <span>Address <span className="optional">(optional)</span></span>
              <input name="address" value={form.address} onChange={updateField} autoComplete="street-address" placeholder="Enter your address" />
            </label>
          </>
        )}
        <label>
          <span>Email</span>
          <input name="email" type="email" value={form.email} onChange={updateField} required autoComplete="email" placeholder="Enter your email" />
        </label>
        <label>
          <span>Password</span>
          <input name="password" type="password" value={form.password} onChange={updateField} required autoComplete={isRegistering ? 'new-password' : 'current-password'} placeholder="Enter your password" />
        </label>
        {error && <p className="form-error" role="alert">{error}</p>}
        <button type="submit" disabled={isSubmitting} className="btn-primary btn-block">
          {isSubmitting ? 'Please wait…' : isRegistering ? 'Create account' : 'Log in'}
        </button>
      </form>
      <p className="auth-switch">
        {isRegistering ? 'Already have an account?' : 'New to Boiyer Pata?'}
        <button type="button" className="btn-ghost" onClick={() => onNavigate(isRegistering ? 'login' : 'register')}>
          {isRegistering ? 'Log in' : 'Register'}
        </button>
      </p>
    </div>
  );
}

function BookCard({ book, onSelect }) {
  return (
    <article className="book-card">
      <div className="book-card-image">
        {book.coverImage ? (
          <img src={book.coverImage} alt={`Cover of ${book.title}`} onError={(e) => { e.target.style.display = 'none'; e.target.nextElementSibling.style.display = 'grid'; }} />
        ) : null}
        <div className="book-cover-placeholder" style={{ display: book.coverImage ? 'none' : 'grid' }}>No cover</div>
      </div>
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
        <div className="book-details-cover">
          {book.coverImage ? (
            <img src={book.coverImage} alt={`Cover of ${book.title}`} onError={(e) => { e.target.style.display = 'none'; e.target.nextElementSibling.style.display = 'grid'; }} />
          ) : null}
          <div className="book-cover-placeholder" style={{ display: book.coverImage ? 'none' : 'grid' }}>No cover</div>
        </div>
        <div className="book-details-info">
          <p className="book-details-genre">{book.genre}</p>
          <h1 id="book-title">{book.title}</h1>
          <p className="book-author">by {book.author}</p>
          <p className="details-description">{book.description || 'No description is available yet.'}</p>
          <div className="book-details-availability">
            <span className={`availability-badge ${book.availableCopies > 0 ? 'available' : 'unavailable'}`}>
              <span className="dot" />
              {book.availableCopies > 0 ? `${book.availableCopies} of ${book.totalCopies} copies available` : 'Currently unavailable'}
            </span>
          </div>
          <div className="book-details-actions">
            <button type="button" onClick={handleRequestBook} disabled={isRequesting || book.availableCopies <= 0} className="btn-primary">
              {isRequesting ? 'Requesting…' : 'Request Book'}
            </button>
          </div>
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
        <button type="button" onClick={() => onNavigate('login')} className="btn-primary">Log in</button>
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
                  <div className="request-cover">
                    {req.book?.coverImage ? (
                      <img src={req.book.coverImage} alt={`Cover of ${req.book.title}`} onError={(e) => { e.target.style.display = 'none'; e.target.nextElementSibling.style.display = 'grid'; }} />
                    ) : null}
                    <div className="book-cover-placeholder small" style={{ display: req.book?.coverImage ? 'none' : 'grid' }}>No cover</div>
                  </div>
                  <div className="request-info-content">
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
                        <div className="request-book-cover">
                          {req.book?.coverImage ? <img src={req.book.coverImage} alt="" /> : <div className="book-cover-placeholder small">No cover</div>}
                        </div>
                        <span className="request-book-title">{req.book?.title || 'Unknown'}</span>
                      </div>
                    </td>
                    <td>
                      <div className="request-user">
                        <span className="request-user-name">{req.user?.name || 'Unknown'}</span>
                        {req.user?.email && <span className="request-user-email">{req.user.email}</span>}
                      </div>
                    </td>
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
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const profileRef = useRef(null);

  useEffect(() => {
    const savedUser = localStorage.getItem('boiyer-pata-user');
    const token = localStorage.getItem('boiyer-pata-token');
    if (savedUser && token) setUser(JSON.parse(savedUser));
  }, []);

  useEffect(() => {
    function handleClickOutside(event) {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setIsProfileOpen(false);
      }
    }
    if (isProfileOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isProfileOpen]);

  function handleAuthSuccess({ token, user: authenticatedUser }) {
    localStorage.setItem('boiyer-pata-token', token);
    localStorage.setItem('boiyer-pata-user', JSON.stringify(authenticatedUser));
    setUser(authenticatedUser);
    setPage('books');
  }

  function logout() {
    localStorage.removeItem('boiyer-pata-token');
    localStorage.removeItem('boiyer-pata-user');
    setUser(null);
    setIsProfileOpen(false);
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

  function getInitials(name) {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  }

  return (
    <main className="page">
      <section className={`welcome-card ${page === 'books' || page === 'my-requests' || page === 'admin-requests' ? 'catalog-card' : ''}`} aria-labelledby="page-title">
        <header className="site-header">
          <div className="site-brand">
            <img src={LOGO_URL} alt="Boiyer Pata" className="site-logo" />
            <div className="brand-text">
              <p className="eyebrow">Book lending made simple</p>
              <h1 id="page-title">Boiyer Pata</h1>
            </div>
          </div>
          <nav className="site-nav" aria-label="Main navigation">
            <button className={page === 'books' ? 'nav-link active' : 'nav-link'} type="button" onClick={openBooks}>Books</button>
            <button className={page === 'membership' ? 'nav-link active' : 'nav-link'} type="button" onClick={() => setPage('membership')}>Membership</button>
            {user && <button className={page === 'my-requests' ? 'nav-link active' : 'nav-link'} type="button" onClick={() => setPage('my-requests')}>My Requests</button>}
            {user?.role === 'admin' && <button className={page === 'admin-requests' ? 'nav-link active' : 'nav-link'} type="button" onClick={() => setPage('admin-requests')}>Admin Requests</button>}
          </nav>
          {user ? (
            <div className="profile-menu" ref={profileRef}>
              <button
                className="profile-trigger"
                type="button"
                onClick={() => setIsProfileOpen(!isProfileOpen)}
                aria-expanded={isProfileOpen}
                aria-haspopup="true"
                aria-label="User menu"
              >
                <span className="profile-avatar">{getInitials(user.name)}</span>
                <span className="profile-name">{user.name}</span>
                <svg className="profile-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </button>
              {isProfileOpen && (
                <div className="profile-dropdown" role="menu">
                  <div className="profile-dropdown-header">
                    <span className="profile-avatar large">{getInitials(user.name)}</span>
                    <div>
                      <p className="profile-dropdown-name">{user.name}</p>
                      <p className="profile-dropdown-email">{user.email}</p>
                    </div>
                  </div>
                  <hr className="dropdown-divider" />
                  <button className="dropdown-item" role="menuitem" type="button" onClick={logout}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                      <polyline points="16 17 21 12 16 7" />
                      <line x1="21" y1="12" x2="9" y2="12" />
                    </svg>
                    Log out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="auth-nav-buttons">
              <button className={page === 'login' ? 'nav-link active' : 'nav-link'} type="button" onClick={() => setPage('login')}>Log in</button>
              <button className={page === 'register' ? 'nav-link active' : 'nav-link'} type="button" onClick={() => setPage('register')}>Register</button>
            </div>
          )}
        </header>

        {page === 'books' && (selectedBookId ? <BookDetails bookId={selectedBookId} onBack={() => setSelectedBookId(null)} user={user} /> : <BooksPage onSelectBook={setSelectedBookId} />)}
        {page === 'membership' && <MembershipPage user={user} onUpdateUser={updateUser} onNavigate={setPage} />}
        {page === 'my-requests' && <MyRequestsPage user={user} onNavigate={setPage} />}
        {page === 'admin-requests' && <AdminRequestsPage user={user} />}
        {page === 'login' && !user && <AuthForm mode="login" onSuccess={handleAuthSuccess} onNavigate={setPage} />}
        {page === 'register' && !user && <AuthForm mode="register" onSuccess={handleAuthSuccess} onNavigate={setPage} />}
      </section>
    </main>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<React.StrictMode><App /></React.StrictMode>);
