import React from 'react';
import { useLocation, Link } from 'react-router-dom';
import './Footer.css';

export default function Footer() {
  const location = useLocation();

  if (location.pathname === '/checkout') {
    return (
      <footer className="footer-simple">
        <div className="container footer-simple-container">
          <p>© 2026 Horizon Hospitality. Bảo lưu mọi quyền.</p>
          <div className="footer-simple-links">
            <Link to="#">Chính sách</Link>
            <Link to="#">Điều khoản</Link>
            <Link to="#">Hỗ trợ</Link>
            <Link to="#">Sơ đồ trang</Link>
          </div>
        </div>
      </footer>
    );
  }

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-col">
            <h3 className="footer-brand">Horizon</h3>
            <p className="footer-desc">
              Nền tảng đặt khách sạn với dữ liệu thật, giao diện hiện đại và trải nghiệm đặt phòng rõ ràng cho các điểm đến Việt Nam.
            </p>
          </div>
          <div className="footer-col">
            <h4 className="footer-heading">KHÁM PHÁ</h4>
            <ul className="footer-links">
              <li><Link to="/">Trang chủ</Link></li>
              <li><Link to="/search">Tìm khách sạn</Link></li>
              <li><Link to="/hotel/1">Chi tiết khách sạn</Link></li>
              <li><Link to="/thank-you">Kết quả thanh toán</Link></li>
            </ul>
          </div>
          <div className="footer-col">
            <h4 className="footer-heading">HỆ THỐNG</h4>
            <ul className="footer-links">
              <li><Link to="/admin">Quản trị</Link></li>
              <li><Link to="#">Chính sách bảo mật</Link></li>
              <li><Link to="#">Điều khoản sử dụng</Link></li>
              <li><Link to="#">Liên hệ</Link></li>
            </ul>
          </div>
          <div className="footer-col">
            <h4 className="footer-heading">NHẬN TIN</h4>
            <p className="footer-desc">Nhận các ưu đãi mới và gợi ý điểm đến hấp dẫn tại Việt Nam.</p>
            <div className="newsletter-form">
              <input type="email" placeholder="Nhập email của bạn" className="newsletter-input" />
              <button className="btn btn-primary newsletter-btn">Đăng ký</button>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <p>© 2026 Horizon Hospitality. Bảo lưu mọi quyền.</p>
          <div className="footer-icons">
            <span>Chính sách</span>
            <span>Điều khoản</span>
            <span>Điểm đến</span>
            <span>Liên hệ</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
