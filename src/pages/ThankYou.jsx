import React, { useEffect, useState } from 'react';
import { useLocation, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle, Info, ShieldCheck } from 'lucide-react';
import './ThankYou.css';
import { apiRequest } from '../lib/api';

export default function ThankYou() {
  const location = useLocation();
  const navigate = useNavigate();

  const [status] = useState(() => {
    const params = new URLSearchParams(location.search);
    const responseCode = params.get('vnp_ResponseCode');
    if (responseCode === '00') return 'success';
    if (responseCode) return 'failed';
    return location.state?.bookingRef ? 'success' : 'success';
  });

  const [message] = useState(() => {
    const params = new URLSearchParams(location.search);
    const responseCode = params.get('vnp_ResponseCode');
    if (responseCode === '00') return 'Đặt phòng và thanh toán thành công.';
    if (responseCode) return `Giao dịch thất bại hoặc đã bị hủy. Mã lỗi: ${responseCode}`;
    return location.state?.bookingRef 
      ? `Đặt phòng (Mã: ${location.state.bookingRef}) và thanh toán thành công.` 
      : 'Cảm ơn bạn đã lựa chọn Horizon.';
  });

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const responseCode = params.get('vnp_ResponseCode');
    const bookingReference = params.get('vnp_TxnRef');
    const transactionNo = params.get('vnp_TransactionNo');
    const bankCode = params.get('vnp_BankCode');
    const amount = params.get('vnp_Amount');

    async function confirmPayment() {
      if (!responseCode || !bookingReference) {
        return;
      }

      try {
        const query = new URLSearchParams({
          bookingReference,
          responseCode,
          transactionNo: transactionNo ?? '',
          bankCode: bankCode ?? '',
          amount: amount ?? '',
        });
        await apiRequest(`/payment/confirm?${query.toString()}`, { method: 'POST' });
      } catch (error) {
        console.error('Confirm payment error', error);
      }
    }

    confirmPayment();
  }, [location]);

  return (
    <div className="thankyou-shell">
      <div className="container thankyou-container">
        <section className={`thankyou-card ${status} animate-rise`}>
          <div className="thankyou-topline">
            <span className="thankyou-kicker">Secure booking response</span>
            <div className="thankyou-pill">
              <ShieldCheck size={14} />
              Xác nhận từ cổng thanh toán
            </div>
          </div>

          {status === 'success' ? (
            <CheckCircle size={84} className="thankyou-icon text-success" />
          ) : (
            <Info size={84} className="thankyou-icon text-danger" />
          )}

          <h1 className="thankyou-title">{message}</h1>

          <p className="thankyou-desc">
            {status === 'success'
              ? 'Chi tiết giao dịch đã được xác nhận. Bạn có thể tiếp tục quản lý chuyến đi hoặc quay lại trang chủ để khám phá thêm nơi lưu trú khác.'
              : 'Hệ thống không hoàn tất được giao dịch. Bạn có thể quay lại bước trước để thử lại hoặc kiểm tra thông tin từ ngân hàng và phương thức thanh toán.'}
          </p>

          <div className="thankyou-actions">
            <Link to="/" className="btn btn-primary">
              Về trang chủ
            </Link>
            {status === 'failed' && (
              <button className="btn btn-secondary" onClick={() => navigate(-1)} type="button">
                <ArrowLeft size={16} />
                Thử lại
              </button>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
