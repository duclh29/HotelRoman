import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import './Header.css';

const navLinks = [
  { path: '/', label: 'Trang chủ' },
  { path: '/search', label: 'Tìm khách sạn' },
  { path: '/admin', label: 'Quản trị' },
];

export default function Header() {
  const location = useLocation();
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    // Check localStorage for initial user
    const user = localStorage.getItem('user');
    if (user) {
      try {
        setCurrentUser(JSON.parse(user));
      } catch (e) {}
    }

    // Listen for custom login event
    const handleLogin = () => {
      const user = localStorage.getItem('user');
      if (user) {
        try {
          setCurrentUser(JSON.parse(user));
        } catch (e) {}
      }
    };

    window.addEventListener('user-login', handleLogin);
    return () => window.removeEventListener('user-login', handleLogin);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('user');
    setCurrentUser(null);
    navigate('/');
  };

  if (location.pathname === '/checkout' || location.pathname === '/login' || location.pathname === '/register') {
    return null; // Do not show header on checkout or auth pages, auth pages have their own layout
  }

  return (
    <header className="header">
      <div className="container header-container">
        <Link to="/" className="logo">Ethereal</Link>

        <nav className="nav-links">
          {navLinks.map((link) => (
            <Link key={link.path} to={link.path} className={`nav-link ${location.pathname === link.path ? 'active' : ''}`}>
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="header-actions">
          {currentUser ? (
            <>
              <div className="auth-pill">
                <span className="auth-pill-name">{currentUser.firstName || currentUser.username}</span>
              </div>
              <button type="button" className="btn btn-secondary" onClick={handleLogout}>Đăng xuất</button>
            </>
          ) : (
            <div style={{ display: 'flex', gap: 10 }}>
              <Link to="/login" className="btn btn-secondary">Đăng nhập</Link>
              <Link to="/register" className="btn btn-primary">Tạo tài khoản</Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
