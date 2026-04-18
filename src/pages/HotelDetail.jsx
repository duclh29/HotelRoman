import React, { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useParams, useSearchParams } from 'react-router-dom';
import {
  Check,
  Eye,
  Heart,
  MapPin,
  Maximize,
  Share2,
  Sparkles,
  Star,
  Users,
  Zap,
} from 'lucide-react';
import './HotelDetail.css';
import { apiRequest } from '../lib/api';
import { useScrollReveal } from '../hooks/useScrollReveal';

function getFallbackDates() {
  const checkIn = new Date();
  checkIn.setDate(checkIn.getDate() + 7);
  const checkOut = new Date(checkIn);
  checkOut.setDate(checkOut.getDate() + 2);
  return {
    checkIn: checkIn.toISOString().slice(0, 10),
    checkOut: checkOut.toISOString().slice(0, 10),
  };
}

export default function HotelDetail() {
  const { id } = useParams();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const [hotel, setHotel] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const revealRef = useScrollReveal();
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 3;

  const selectedSearch = useMemo(() => {
    const fallback = getFallbackDates();
    return {
      checkIn: location.state?.checkIn || searchParams.get('checkIn') || fallback.checkIn,
      checkOut: location.state?.checkOut || searchParams.get('checkOut') || fallback.checkOut,
      adults: Number(location.state?.adults || searchParams.get('adults') || 2),
      children: Number(location.state?.children || searchParams.get('children') || 0),
    };
  }, [location.state, searchParams]);

  useEffect(() => {
    let ignore = false;

    async function loadHotel() {
      try {
        setLoading(true);
        const params = new URLSearchParams({
          checkIn: selectedSearch.checkIn,
          checkOut: selectedSearch.checkOut,
          adults: String(selectedSearch.adults),
          children: String(selectedSearch.children),
        });
        const data = await apiRequest(`/hotels/${id}?${params.toString()}`);
        if (!ignore) {
          setHotel(data);
          setError('');
        }
      } catch (fetchError) {
        if (!ignore) {
          setError(fetchError.message);
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    loadHotel();
    return () => {
      ignore = true;
    };
  }, [id, selectedSearch]);

  const formatCurrency = (value) =>
    new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
      maximumFractionDigits: 0,
    }).format(value ?? 0);

  if (loading) {
    return <div className="container detail-state">Đang tải thông tin khách sạn...</div>;
  }

  if (error || !hotel) {
    return <div className="container detail-state">{error || 'Không tìm thấy khách sạn.'}</div>;
  }

  const primaryRoom = hotel.rooms?.[0];
  const amenities = hotel.amenities?.length ? hotel.amenities : ['Hồ bơi', 'WiFi miễn phí', 'Hỗ trợ 24/7'];
  const gallerySources = [
    hotel.mainImageUrl,
    ...(hotel.rooms?.map((room) => room.mainImageUrl || hotel.mainImageUrl) ?? []),
  ].filter(Boolean);

  const totalPages = Math.ceil((hotel.rooms?.length || 0) / itemsPerPage);
  const paginatedRooms = hotel.rooms?.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage) || [];

  return (
    <div className="detail-shell" ref={revealRef}>
      <div className="container">
        <div className="detail-breadcrumb">
          <Link to="/">Trang chủ</Link>
          <span>/</span>
          <Link to={`/search?city=${encodeURIComponent(hotel.city || '')}`}>Khách sạn</Link>
          <span>/</span>
          <span>{hotel.name}</span>
        </div>

        <section className="detail-hero-card" data-reveal="up">
          <div className="detail-hero-top">
            <div>
              <span className="detail-kicker">Khách sạn nổi bật</span>
              <h1>{hotel.name}</h1>
              <p className="detail-location">
                <MapPin size={16} />
                {[hotel.address, hotel.city, hotel.country].filter(Boolean).join(', ')}
              </p>
            </div>

            <div className="detail-actions">
              <div className="detail-rating-pill">
                <span className="detail-stars">
                  {Array.from({ length: hotel.stars ?? 0 }).map((_, index) => (
                    <Star key={`${hotel.id}-star-${index}`} size={14} fill="currentColor" />
                  ))}
                </span>
                <span>{hotel.stars} sao</span>
              </div>
              <button type="button" className="detail-icon-btn" aria-label="Chia sẻ">
                <Share2 size={18} />
              </button>
              <button type="button" className="detail-icon-btn" aria-label="Yêu thích">
                <Heart size={18} />
              </button>
            </div>
          </div>

          <div className="detail-gallery">
            <div
              className="detail-gallery-main"
              style={{ backgroundImage: `url(${gallerySources[0] || hotel.mainImageUrl})` }}
            />
            <div className="detail-gallery-stack">
              {gallerySources.slice(1, 4).map((image, index) => (
                <div
                  key={`${hotel.id}-gallery-${index}`}
                  className="detail-gallery-small"
                  data-reveal="up"
                  data-reveal-delay={index + 1}
                  style={{ backgroundImage: `url(${image})` }}
                />
              ))}
              <div
                className="detail-gallery-small detail-gallery-more"
                style={{ backgroundImage: `url(${gallerySources[4] || hotel.mainImageUrl})` }}
              >
                <span>+{Math.max((hotel.rooms?.length ?? 0) - 1, 0)} loại phòng</span>
              </div>
            </div>
          </div>
        </section>

        <div className="detail-layout">
          <main className="detail-main">
            <section className="detail-section detail-intro-card" data-reveal="up">
              <div className="detail-section-heading">
                <span className="detail-kicker">Thông tin khách sạn</span>
                <h2>Không gian nghỉ dưỡng được trình bày đầy đủ với hình ảnh, tiện ích và phòng đang còn phù hợp.</h2>
              </div>
              <p>{hotel.description}</p>

              <div className="detail-highlight-grid">
                {[
                  'Dữ liệu khách sạn, giá và ảnh được lấy từ backend của hệ thống',
                  'Thông tin đặt phòng đang bám theo thành phố, ngày lưu trú và số lượng khách bạn đã chọn',
                  'Luồng thanh toán tiếp theo sẽ dùng chính phòng bạn chọn ở bên dưới',
                ].map((item, index) => (
                  <div key={item} className="detail-highlight-item" data-reveal="up" data-reveal-delay={index + 1}>
                    <Sparkles size={18} />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </section>

            <section className="detail-section" data-reveal="up">
              <div className="detail-section-heading">
                <span className="detail-kicker">Tiện ích</span>
                <h2>Những trải nghiệm nổi bật tại khách sạn</h2>
              </div>
              <div className="detail-amenities-grid">
                {amenities.map((amenity, index) => (
                  <div key={amenity} className="detail-amenity-card" data-reveal="up" data-reveal-delay={(index % 3) + 1}>
                    <div className="detail-amenity-icon">
                      <Sparkles size={18} />
                    </div>
                    <span>{amenity}</span>
                  </div>
                ))}
              </div>
            </section>

            <section className="detail-section" data-reveal="up">
              <div className="detail-section-heading">
                <span className="detail-kicker">Phòng khả dụng</span>
                <h2>Chọn loại phòng phù hợp với lịch và số khách của bạn</h2>
              </div>

              <div className="detail-room-list">
                {paginatedRooms.map((room, index) => (
                  <article key={room.id} className="detail-room-card" data-reveal="up" data-reveal-delay={Math.min(index + 1, 3)}>
                    <div
                      className="detail-room-media"
                      style={{ backgroundImage: `url(${room.mainImageUrl || hotel.mainImageUrl})` }}
                    />

                    <div className="detail-room-content">
                      <div className="detail-room-header">
                        <div>
                          <span className="detail-room-eyebrow">Loại phòng</span>
                          <h3>{room.name}</h3>
                        </div>
                        <div className="detail-room-price-box">
                          <strong>{formatCurrency(room.pricePerNight)}</strong>
                          <span>/ đêm</span>
                        </div>
                      </div>

                      <div className="detail-room-specs">
                        <span>
                          <Users size={14} />
                          {room.capacityAdults} người lớn, {room.capacityChildren} trẻ em
                        </span>
                        <span>
                          <Maximize size={14} />
                          {room.sizeSqm} m²
                        </span>
                        <span>
                          <Eye size={14} />
                          {room.viewType || 'View tiêu chuẩn'}
                        </span>
                      </div>

                      <ul className="detail-room-perks">
                        {(room.amenities?.length
                          ? room.amenities
                          : ['Giá linh hoạt', 'Nhận phòng thuận tiện', 'Hỗ trợ khách lưu trú 24/7']
                        ).map((amenity) => (
                          <li key={`${room.id}-${amenity}`}>
                            <Check size={14} />
                            <span>{amenity}</span>
                          </li>
                        ))}
                      </ul>

                      <div className="detail-room-footer">
                        <div className="detail-room-note">
                          Lịch hiện tại: {selectedSearch.checkIn} đến {selectedSearch.checkOut} • {selectedSearch.adults} người lớn
                          {selectedSearch.children ? ` • ${selectedSearch.children} trẻ em` : ''}
                        </div>
                        <Link
                          to="/checkout"
                          state={{
                            hotel,
                            room,
                            checkIn: selectedSearch.checkIn,
                            checkOut: selectedSearch.checkOut,
                            adults: selectedSearch.adults,
                            children: selectedSearch.children,
                          }}
                          className="btn btn-primary"
                        >
                          Đặt phòng này
                        </Link>
                      </div>
                    </div>
                  </article>
                ))}
              </div>

              {totalPages > 1 && (
                <div className="search-pagination" style={{justifyContent: 'flex-start', marginTop: 24}}>
                  <button 
                    type="button" 
                    className="search-page-btn" 
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                  >
                    &lt;
                  </button>
                  {Array.from({ length: totalPages }).map((_, i) => (
                    <button 
                      key={i} 
                      type="button" 
                      className={`search-page-btn ${currentPage === i + 1 ? 'active' : ''}`}
                      onClick={() => setCurrentPage(i + 1)}
                    >
                      {i + 1}
                    </button>
                  ))}
                  <button 
                    type="button" 
                    className="search-page-btn" 
                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                  >
                    &gt;
                  </button>
                </div>
              )}
            </section>
          </main>

          <aside className="detail-sidebar" data-reveal="right">
            <div className="detail-booking-card">
              <span className="detail-kicker">Thông tin đặt phòng</span>
              <div className="detail-booking-price">
                <strong>{formatCurrency(primaryRoom?.pricePerNight ?? hotel.basePrice)}</strong>
                <span>/ đêm</span>
              </div>

              <div className="detail-booking-fields">
                <div className="detail-booking-field">
                  <label>Nhận phòng</label>
                  <input type="text" value={selectedSearch.checkIn} readOnly />
                </div>
                <div className="detail-booking-field">
                  <label>Trả phòng</label>
                  <input type="text" value={selectedSearch.checkOut} readOnly />
                </div>
                <div className="detail-booking-field">
                  <label>Khách lưu trú</label>
                  <input
                    type="text"
                    value={`${selectedSearch.adults} người lớn${selectedSearch.children ? `, ${selectedSearch.children} trẻ em` : ''}`}
                    readOnly
                  />
                </div>
              </div>

              <div className="detail-booking-summary">
                <div className="detail-booking-row">
                  <span>Giá phòng tham khảo</span>
                  <span>{formatCurrency(primaryRoom?.pricePerNight ?? hotel.basePrice)}</span>
                </div>
                <div className="detail-booking-row">
                  <span>Thành phố</span>
                  <span>{hotel.city}</span>
                </div>
                <div className="detail-booking-row total">
                  <span>Điểm đến</span>
                  <span>{hotel.name}</span>
                </div>
              </div>

              {primaryRoom ? (
                <Link
                  to="/checkout"
                  state={{
                    hotel,
                    room: primaryRoom,
                    checkIn: selectedSearch.checkIn,
                    checkOut: selectedSearch.checkOut,
                    adults: selectedSearch.adults,
                    children: selectedSearch.children,
                  }}
                  className="btn btn-primary detail-booking-cta"
                >
                  Tiếp tục thanh toán
                </Link>
              ) : (
                <button type="button" className="btn btn-primary detail-booking-cta" disabled>
                  Tạm hết phòng
                </button>
              )}

              <p className="detail-booking-footnote">Bạn sẽ chỉ được chuyển sang bước thanh toán sau khi chọn phòng phù hợp.</p>
            </div>

            <div className="detail-signal-card">
              <Zap size={16} />
              <span>Thông tin phòng, thành phố, tiện ích và hình ảnh đều lấy từ dữ liệu đã seed trong database.</span>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
