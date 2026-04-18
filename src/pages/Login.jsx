import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { apiRequest } from '../lib/api';
import './Auth.css';

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const [formData, setFormData] = useState({
    username: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Get the redirect path from location state, default to home
  const from = location.state?.from || '/';

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
        ...prev,
        [name]: value
    }));
    // Clear error when typing
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.username || !formData.password) {
      setError('Vui lòng nhập tên đăng nhập và mật khẩu.');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const response = await apiRequest('/auth/login', {
        method: 'POST',
        body: JSON.stringify(formData)
      });
      
      // Save user to localStorage
      localStorage.setItem('user', JSON.stringify({
        token: response.token,
        ...response.userProfile
      }));

      // Fire a custom event to update App/Header state instantly
      window.dispatchEvent(new Event('user-login'));

      // Redirect back to where the user came from, preserving state
      navigate(from, { state: location.state });
      
    } catch (err) {
      setError(err.message || 'Sai tên đăng nhập hoặc mật khẩu. Vui lòng thử lại.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <Link to="/" className="auth-back-home">
        <ArrowLeft size={16} /> Quay lại trang chủ
      </Link>

      <div className="auth-form-side">
        <div className="auth-form-container">
          <div className="auth-glass-panel">
            <div className="auth-header">
              <Link to="/" className="auth-logo">ETHEREAL</Link>
              <h1 className="auth-title">Chào mừng trở lại</h1>
              <p className="auth-subtitle">Đăng nhập tài khoản để tiếp tục</p>
            </div>

            {error && <div className="auth-error">{error}</div>}

            <form onSubmit={handleSubmit} className="auth-form">
              <div className="form-group">
                <label htmlFor="username">Tên đăng nhập</label>
                <input
                  type="text"
                  id="username"
                  name="username"
                  className="auth-input"
                  placeholder="Nhập tên đăng nhập"
                  value={formData.username}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <label htmlFor="password" style={{ marginBottom: 0 }}>Mật khẩu</label>
                  <a href="#" className="auth-forgot-password">Quên mật khẩu?</a>
                </div>
                <input
                  type="password"
                  id="password"
                  name="password"
                  className="auth-input"
                  placeholder="Nhập mật khẩu"
                  style={{ marginTop: '0.5rem' }}
                  value={formData.password}
                  onChange={handleChange}
                />
              </div>

              <button 
                type="submit" 
                className="btn btn-primary auth-submit-btn"
                disabled={isLoading}
              >
                {isLoading ? <Loader2 className="spinning" size={20} /> : 'Đăng Nhập'}
              </button>
            </form>

            <div className="auth-footer">
              Chưa có tài khoản? <Link to="/register" state={location.state} className="auth-link">Đăng ký ngay</Link>
            </div>
          </div>
        </div>
      </div>

      <div 
        className="auth-image-side"
        style={{ backgroundImage: 'url("https://images.unsplash.com/photo-1542314831-c6a4d14fffac?auto=format&fit=crop&q=80")' }}
      >
        <div className="auth-image-content">
          <h2>Trải nghiệm đẳng cấp</h2>
          <p>Khám phá bộ sưu tập những kỳ nghỉ trọn vẹn tại các khách sạn hàng đầu thế giới với Ethereal Concierge.</p>
        </div>
      </div>
    </div>
  );
}
