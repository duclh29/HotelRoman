import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { apiRequest } from '../lib/api';
import './Auth.css';

export default function Register() {
  const navigate = useNavigate();
  const location = useLocation();
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    username: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Get redirect path
  const from = location.state?.from || '/';

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
        ...prev,
        [name]: value
    }));
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Basic validation
    if (!formData.username || !formData.email || !formData.password) {
      setError('Vui lòng điền đầy đủ các trường bắt buộc.');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Mật khẩu nhập lại không khớp.');
      return;
    }

    if (formData.password.length < 6) {
      setError('Mật khẩu phải có ít nhất 6 ký tự.');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      // Remove confirmPassword before sending to API
      const { confirmPassword, ...registerData } = formData;
      
      const response = await apiRequest('/auth/register', {
        method: 'POST',
        body: JSON.stringify(registerData)
      });
      
      // Save user to localStorage (auto-login)
      localStorage.setItem('user', JSON.stringify({
        token: response.token,
        ...response.userProfile
      }));

      // Fire a custom event to update App/Header state instantly
      window.dispatchEvent(new Event('user-login'));

      // Redirect to from, preserving state
      navigate(from, { state: location.state });
      
    } catch (err) {
      setError(err.message || 'Có lỗi xảy ra khi đăng ký. Vui lòng thử lại.');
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
              <h1 className="auth-title">Tạo tài khoản mới</h1>
              <p className="auth-subtitle">Tham gia với Ethereal để nhận nhiều ưu đãi</p>
            </div>

            {error && <div className="auth-error">{error}</div>}

            <form onSubmit={handleSubmit} className="auth-form">
              <div className="auth-form-row">
                <div className="form-group">
                  <label htmlFor="firstName">Tên</label>
                  <input
                    type="text"
                    id="firstName"
                    name="firstName"
                    className="auth-input"
                    placeholder="Tên"
                    value={formData.firstName}
                    onChange={handleChange}
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="lastName">Họ</label>
                  <input
                    type="text"
                    id="lastName"
                    name="lastName"
                    className="auth-input"
                    placeholder="Họ"
                    value={formData.lastName}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="username">Tên đăng nhập *</label>
                <input
                  type="text"
                  id="username"
                  name="username"
                  className="auth-input"
                  placeholder="Chọn tên đăng nhập"
                  value={formData.username}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="email">Email *</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  className="auth-input"
                  placeholder="Địa chỉ email hợp lệ"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="auth-form-row">
                <div className="form-group">
                  <label htmlFor="password">Mật khẩu *</label>
                  <input
                    type="password"
                    id="password"
                    name="password"
                    className="auth-input"
                    placeholder="Ít nhất 6 ký tự"
                    value={formData.password}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="confirmPassword">Nhập lại *</label>
                  <input
                    type="password"
                    id="confirmPassword"
                    name="confirmPassword"
                    className="auth-input"
                    placeholder="Nhập lại mật khẩu"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <button 
                type="submit" 
                className="btn btn-primary auth-submit-btn"
                disabled={isLoading}
              >
                {isLoading ? <Loader2 className="spinning" size={20} /> : 'Đăng Ký'}
              </button>
            </form>

            <div className="auth-footer">
              Đã có tài khoản? <Link to="/login" state={location.state} className="auth-link">Đăng nhập</Link>
            </div>
          </div>
        </div>
      </div>

      <div 
        className="auth-image-side"
        style={{ backgroundImage: 'url("https://images.unsplash.com/photo-1542314831-c6a4d14fffac?auto=format&fit=crop&q=80")' }}
      >
        <div className="auth-image-content">
          <h2>Bắt đầu hành trình</h2>
          <p>Tạo tài khoản để quản lý danh sách yêu thích, theo dõi đơn đặt phòng và nhận ưu đãi độc quyền.</p>
        </div>
      </div>
    </div>
  );
}
