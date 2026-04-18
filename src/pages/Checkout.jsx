import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Building,
  CreditCard,
  Headset,
  Info,
  Lock,
  MapPin,
  Shield,
  User,
  Tag,
  QrCode,
  Smartphone
} from 'lucide-react';
import './Checkout.css';
import { apiRequest } from '../lib/api';
import { useScrollReveal } from '../hooks/useScrollReveal';

export default function Checkout() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const location = useLocation();
  const navigate = useNavigate();
  const bookingState = location.state;
  const revealRef = useScrollReveal();
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    specialRequests: '',
  });

  const hotel = bookingState?.hotel;
  const room = bookingState?.room;
  const checkIn = bookingState?.checkIn;
  const checkOut = bookingState?.checkOut;
  const adults = bookingState?.adults ?? 2;
  const children = bookingState?.children ?? 0;

  // Promo Code State
  const [promoCode, setPromoCode] = useState('');
  const [discount, setDiscount] = useState(0);
  const [promoError, setPromoError] = useState('');

  // Payment Selection
  const [paymentMethod, setPaymentMethod] = useState('CARD');
  const [showQrModal, setShowQrModal] = useState(false);
  const [createdBookingRef, setCreatedBookingRef] = useState(null);

  // VNPay Demo State
  const [vnpayForm, setVnpayForm] = useState({
    cardNumber: '',
    cardName: '',
    issueDate: '',
  });
  const [otpStep, setOtpStep] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [countdown, setCountdown] = useState(0);

  useEffect(() => {
    let timer;
    if (countdown > 0) {
      timer = setInterval(() => setCountdown(c => c - 1), 1000);
    }
    return () => clearInterval(timer);
  }, [countdown]);

  if (!hotel || !room || !checkIn || !checkOut) {
    return (
      <div className="container checkout-missing-state">
        <p>Thiếu thông tin booking. Vui lòng quay lại trang chi tiết khách sạn và chọn phòng.</p>
        <button type="button" className="btn btn-primary" onClick={() => navigate('/search')}>
          Về danh sách khách sạn
        </button>
      </div>
    );
  }

  // Check Auth
  const userStr = localStorage.getItem('user');
  if (!userStr) {
    return (
      <div className="container checkout-missing-state">
        <p>Bạn cần đăng nhập để tiếp tục thanh toán.</p>
        <button 
          type="button" 
          className="btn btn-primary" 
          onClick={() => navigate('/login', { state: { from: '/checkout', hotel, room, checkIn, checkOut, adults, children } })}
        >
          Đăng nhập ngay
        </button>
      </div>
    );
  }

  const nights = Math.max(1, Math.round((new Date(checkOut) - new Date(checkIn)) / (1000 * 60 * 60 * 24)));
  const subTotal = room.pricePerNight * nights;
  const taxes = Math.round(subTotal * 0.1);
  const serviceFees = 0;
  const totalBeforeDiscount = subTotal + taxes + serviceFees;
  const totalPrice = Math.max(0, totalBeforeDiscount - discount);

  const formatCurrency = (value) =>
    new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
      maximumFractionDigits: 0,
    }).format(value ?? 0);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleApplyPromo = () => {
    if (promoCode.toUpperCase() === 'SUMMER20') {
      setDiscount(totalBeforeDiscount * 0.2); 
      setPromoError('');
    } else if (promoCode.toUpperCase() === 'MINUS500') {
      setDiscount(500000);
      setPromoError('');
    } else {
      setDiscount(0);
      setPromoError('Mã giảm giá không hợp lệ. (Thử: SUMMER20, MINUS500)');
    }
  };

  const handleSendOTP = () => {
    if (!vnpayForm.cardNumber || !vnpayForm.cardName || !vnpayForm.issueDate) {
      setError('Vui lòng nhập đủ thông tin thẻ (demo VNPay) để nhận mã OTP.');
      return;
    }
    setError('');
    setOtpStep(true);
    setCountdown(60);
    // In demo, we just let them type any OTP
  };

  const handleCheckout = async () => {
    if (!form.firstName || !form.lastName || !form.email || !form.phone) {
      setError('Vui lòng nhập đầy đủ thông tin liên hệ trước khi thanh toán.');
      return;
    }

    if (paymentMethod === 'CARD') {
      if (!otpStep || !otpCode) {
        setError('Vui lòng nhập và xác thực mã OTP trước khi thanh toán.');
        return;
      }
  
      if (countdown === 0) {
        setError('Mã OTP đã hết hạn (60s), vui lòng gửi yêu cầu mã mới.');
        return;
      }
    }

    setLoading(true);
    setError('');

    try {
      const booking = await apiRequest('/bookings', {
        method: 'POST',
        body: JSON.stringify({
          guestName: `${form.firstName} ${form.lastName}`.trim(),
          guestPhone: form.phone,
          guestEmail: form.email,
          specialRequests: form.specialRequests,
          subTotal,
          taxes,
          serviceFees,
          totalPrice,
          bookingDetails: [
            {
              roomId: room.id,
              checkIn,
              checkOut,
              adults,
              children,
            },
          ],
        }),
      });

      setCreatedBookingRef(booking.bookingReference);

      if (paymentMethod === 'VNPAY') {
        setShowQrModal(true);
        setLoading(false);
      } else {
        // Direct to thank you simulating generic success payment
        setLoading(false);
        navigate('/thank-you', { state: { bookingRef: booking.bookingReference } });
      }
    } catch (checkoutError) {
      console.error('Payment error', checkoutError);
      setError(checkoutError.message || 'Lỗi khi kết nối hệ thống. Vui lòng thử lại sau.');
      setLoading(false);
    }
  };

  return (
    <div className="checkout-shell" ref={revealRef}>
      <div className="container">
        <section className="checkout-top-banner" data-reveal="up">
          <div>
            <span className="checkout-kicker">Thanh toán bảo mật</span>
            <h1>Hoàn tất bước cuối để giữ chỗ cho kỳ nghỉ của bạn.</h1>
            <p>
              Kiểm tra lại thông tin khách, lịch lưu trú và phòng đã chọn trước khi chuyển sang cổng thanh toán VNPay.
            </p>
          </div>
          <div className="checkout-top-signals">
            <div>
              <Lock size={18} />
              <span>Mã hóa giao dịch</span>
            </div>
            <div>
              <Shield size={18} />
              <span>Xử lý an toàn</span>
            </div>
          </div>
        </section>

        <div className="checkout-grid">
          <main className="checkout-content">
            <section className="checkout-panel" data-reveal="left">
              <div className="checkout-panel-heading">
                <div className="checkout-panel-icon">
                  <User size={18} />
                </div>
                <div>
                  <span className="checkout-panel-kicker">Thông tin khách đặt</span>
                  <h2>Thông tin liên hệ</h2>
                </div>
              </div>

              <div className="checkout-form-grid">
                <div className="checkout-field">
                  <label>Họ</label>
                  <input type="text" name="firstName" value={form.firstName} onChange={handleChange} placeholder="Ví dụ: Nguyễn" />
                </div>
                <div className="checkout-field">
                  <label>Tên</label>
                  <input type="text" name="lastName" value={form.lastName} onChange={handleChange} placeholder="Ví dụ: An" />
                </div>
                <div className="checkout-field">
                  <label>Email</label>
                  <input type="email" name="email" value={form.email} onChange={handleChange} placeholder="ban@example.com" />
                </div>
                <div className="checkout-field">
                  <label>Số điện thoại</label>
                  <input type="tel" name="phone" value={form.phone} onChange={handleChange} placeholder="+84 000 000 000" />
                </div>
                <div className="checkout-field checkout-field-full">
                  <label>Yêu cầu đặc biệt</label>
                  <textarea name="specialRequests" value={form.specialRequests} onChange={handleChange} placeholder="Nhận phòng muộn, tầng cao, không hút thuốc..." rows="4" />
                </div>
              </div>
            </section>

            <section className="checkout-panel" data-reveal="left" data-reveal-delay="1">
              <div className="checkout-panel-heading">
                <div className="checkout-panel-icon">
                  <CreditCard size={18} />
                </div>
                <div>
                  <span className="checkout-panel-kicker">Thanh toán</span>
                  <h2>Chọn phương thức thanh toán</h2>
                </div>
              </div>

              <div className="payment-method-toggle">
                <label className={`payment-method-card ${paymentMethod === 'CARD' ? 'active' : ''}`}>
                  <input type="radio" value="CARD" checked={paymentMethod === 'CARD'} onChange={() => setPaymentMethod('CARD')} />
                  <CreditCard size={18} />
                  Thẻ ngân hàng
                </label>
                <label className={`payment-method-card ${paymentMethod === 'VNPAY' ? 'active' : ''}`}>
                  <input type="radio" value="VNPAY" checked={paymentMethod === 'VNPAY'} onChange={() => setPaymentMethod('VNPAY')} />
                  <QrCode size={18} />
                  Ví VNPay (Quét QR)
                </label>
              </div>

              {paymentMethod === 'CARD' && (
                <div className="checkout-card-preview" style={{flexDirection: 'column', alignItems: 'stretch'}}>
                  <div className="checkout-payment-fields" style={{marginLeft: 0}}>
                    <div className="checkout-field" style={{marginBottom: 16}}>
                      <label>Số thẻ</label>
                      <input type="text" value={vnpayForm.cardNumber} onChange={e => setVnpayForm({...vnpayForm, cardNumber: e.target.value})} placeholder="9704..." />
                    </div>
                    <div className="checkout-payment-row" style={{marginBottom: 16}}>
                      <div className="checkout-field">
                        <label>Tên in trên thẻ</label>
                        <input type="text" value={vnpayForm.cardName} onChange={e => setVnpayForm({...vnpayForm, cardName: e.target.value})} placeholder="NGUYEN VAN A" />
                      </div>
                      <div className="checkout-field">
                        <label>Ngày cấp</label>
                        <input type="text" value={vnpayForm.issueDate} onChange={e => setVnpayForm({...vnpayForm, issueDate: e.target.value})} placeholder="MM/YY" />
                      </div>
                    </div>

                    {!otpStep ? (
                      <button type="button" className="btn btn-secondary" onClick={handleSendOTP} style={{width: '100%'}}>
                        Nhận mã OTP
                      </button>
                    ) : (
                      <div className="checkout-field">
                        <label>Nhập mã OTP</label>
                        <div style={{display: 'flex', gap: 12}}>
                          <input type="text" value={otpCode} onChange={e => setOtpCode(e.target.value)} placeholder="Nhập 6 số..." style={{flex: 1}} />
                          <button type="button" className="btn btn-secondary" onClick={handleSendOTP} disabled={countdown > 0}>
                            {countdown > 0 ? `Chờ ${countdown}s` : 'Gửi lại mã'}
                          </button>
                        </div>
                        {countdown === 0 && <span style={{color: '#dc2626', fontSize: 13, marginTop: 6, display: 'block'}}>Mã OTP đã hết hạn, vui lòng gửi lại mã.</span>}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {paymentMethod === 'VNPAY' && (
                <div style={{padding: '32px 24px', background: '#f8fafc', borderRadius: 16, textAlign: 'center', border: '1px dashed #cbd5e1'}}>
                  <Smartphone size={32} style={{color: 'var(--primary-color)', margin: '0 auto 12px'}} />
                  <h3 style={{fontSize: 16, marginBottom: 8}}>Thanh toán qua ứng dụng VNPay</h3>
                  <p style={{color: 'var(--text-muted)', fontSize: 14, margin: '0 auto', maxWidth: 300, lineHeight: 1.6}}>
                    Nhấn nút xác nhận thanh toán ở phía bển phải. Hệ thống sẽ giữ chỗ booking và hiển thị mã QR.
                    Sử dụng ứng dụng ngân hàng để quét mã QR và hoàn thành giao dịch.
                  </p>
                </div>
              )}
            </section>

            <div className="checkout-info-banner" data-reveal="up">
              <Info size={18} />
              <p>
                Đây là form thanh toán nội bộ demo. Sau bước này hệ thống sẽ tạo booking chuẩn, và sau đó chuyển hướng đến VNPay để hoàn thành thanh toán.
              </p>
            </div>

            {error && (
              <div className="checkout-error-banner">
                <Info size={18} />
                <p>{error}</p>
              </div>
            )}
          </main>

          <aside className="checkout-sidebar" data-reveal="right">
            <div className="checkout-summary-card">
              <div className="checkout-summary-media" style={{ backgroundImage: `url(${hotel.mainImageUrl})` }}>
                <div className="checkout-summary-overlay">
                  <span className="checkout-summary-badge">Thông tin lưu trú</span>
                  <h3>{hotel.name}</h3>
                  <p>
                    <MapPin size={13} />
                    {[hotel.city, hotel.country].filter(Boolean).join(', ')}
                  </p>
                </div>
              </div>

              <div className="checkout-summary-body">
                <div className="checkout-summary-row top">
                  <div>
                    <span className="summary-kicker">Loại phòng</span>
                    <strong>{room.name}</strong>
                  </div>
                  <Building size={20} />
                </div>

                <div className="checkout-summary-grid">
                  <div>
                    <span className="summary-kicker">Nhận / trả phòng</span>
                    <strong>{checkIn} - {checkOut}</strong>
                  </div>
                  <div>
                    <span className="summary-kicker">Khách lưu trú</span>
                    <strong>{adults} người lớn{children ? `, ${children} trẻ em` : ''}</strong>
                  </div>
                </div>

                <div className="checkout-price-breakdown">
                  <div className="checkout-price-row">
                    <span>Giá phòng ({nights} đêm)</span>
                    <span>{formatCurrency(subTotal)}</span>
                  </div>
                  <div className="checkout-price-row">
                    <span>Thuế và phí</span>
                    <span>{formatCurrency(taxes + serviceFees)}</span>
                  </div>
                  {discount > 0 && (
                    <div className="checkout-price-row" style={{color: '#15803d', fontWeight: 'bold'}}>
                      <span>Giảm giá</span>
                      <span>-{formatCurrency(discount)}</span>
                    </div>
                  )}
                  <div className="checkout-price-row total">
                    <span>Tổng thanh toán</span>
                    <strong>{formatCurrency(totalPrice)}</strong>
                  </div>
                </div>

                {/* Promo Code Input */}
                <div className="checkout-promo-box" style={{marginTop: 16, marginBottom: 16, borderTop: '1px dashed #dfe3e8', paddingTop: 16}}>
                  <div style={{display: 'flex', gap: 8}}>
                    <input 
                      type="text" 
                      placeholder="Mã giảm giá..." 
                      value={promoCode} 
                      onChange={(e) => setPromoCode(e.target.value)} 
                      style={{padding: '8px 12px'}} 
                    />
                    <button type="button" className="btn btn-secondary" onClick={handleApplyPromo} style={{whiteSpace: 'nowrap', minHeight: 'auto', padding: '8px 16px', borderRadius: 8}}>
                      Áp dụng
                    </button>
                  </div>
                  {promoError && <span style={{color: '#dc2626', fontSize: 12, marginTop: 4, display: 'block'}}>{promoError}</span>}
                </div>

                <button className="btn btn-primary checkout-cta" onClick={handleCheckout} disabled={loading} type="button">
                  {loading ? 'Đang xử lý...' : 'Xác nhận thanh toán'}
                </button>

                <div className="checkout-policy">
                  Bằng việc xác nhận, bạn đồng ý với điều khoản sử dụng và chính sách đặt phòng của hệ thống.
                </div>
              </div>
            </div>

            <div className="checkout-trust-row">
              <div className="checkout-trust-pill">
                <Shield size={14} />
                Thanh toán an toàn
              </div>
              <div className="checkout-trust-pill">
                <Headset size={14} />
                Hỗ trợ khách hàng 24/7
              </div>
            </div>
          </aside>
        </div>
      </div>

      {showQrModal && (
        <div className="payment-qr-modal">
          <div className="payment-qr-content">
             <h3>Quét mã để thanh toán</h3>
             <p>Xin vui lòng sử dụng ứng dụng Ngân hàng hoặc ứng dụng Ví VNPay để quét mã vuông dưới đây.<br/><br/>Mã Đơn Đặt: <strong>{createdBookingRef}</strong></p>
             <div className="payment-qr-code">
               <img src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=VNPAY_DATA_${createdBookingRef}`} alt="VNPay QR" />
             </div>
             <button type="button" className="btn btn-primary" onClick={() => navigate('/thank-you', { state: { bookingRef: createdBookingRef } })} style={{width: '100%', marginBottom: 12}}>
               Tiếp tục (Khách đã chuyển khoản)
             </button>
             <button type="button" className="btn btn-secondary" onClick={() => setShowQrModal(false)} style={{width: '100%'}}>
               Đóng
             </button>
          </div>
        </div>
      )}
    </div>
  );
}

