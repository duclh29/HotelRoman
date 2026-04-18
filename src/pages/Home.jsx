import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Calendar, CheckCircle2, Clock, MapPin, ShieldCheck, User, Zap } from 'lucide-react';
import './Home.css';
import { apiRequest } from '../lib/api';
import { useScrollReveal } from '../hooks/useScrollReveal';

function getDefaultSearchValues() {
  const checkIn = new Date();
  checkIn.setDate(checkIn.getDate() + 7);
  const checkOut = new Date(checkIn);
  checkOut.setDate(checkOut.getDate() + 2);
  return {
    checkIn: checkIn.toISOString().slice(0, 10),
    checkOut: checkOut.toISOString().slice(0, 10),
  };
}

export default function Home() {
  const [hotels, setHotels] = useState([]);
  const [cities, setCities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const revealRef = useScrollReveal();
  const defaultDates = useMemo(() => getDefaultSearchValues(), []);
  const [searchForm, setSearchForm] = useState({
    city: '',
    checkIn: defaultDates.checkIn,
    checkOut: defaultDates.checkOut,
    adults: 2,
    children: 0,
  });

  useEffect(() => {
    let ignore = false;

    async function loadHomeData() {
      try {
        const [hotelResponse, cityResponse] = await Promise.all([
          apiRequest('/hotels'),
          apiRequest('/hotels/cities'),
        ]);

        if (!ignore) {
          setHotels(hotelResponse ?? []);
          setCities(cityResponse ?? []);
          setSearchForm((current) => ({
            ...current,
            city: current.city || cityResponse?.[0] || '',
          }));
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

    loadHomeData();
    return () => {
      ignore = true;
    };
  }, []);

  const destinationSummary = useMemo(() => {
    const grouped = hotels.reduce((accumulator, hotel) => {
      const city = hotel.city || 'Khác';
      accumulator[city] = (accumulator[city] || 0) + 1;
      return accumulator;
    }, {});
    return Object.entries(grouped).map(([city, count]) => ({ city, count }));
  }, [hotels]);

  const featuredHotels = hotels.slice(0, 8);
  const destinationCards = destinationSummary.slice(0, 4);

  const formatCurrency = (value) =>
    new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
      maximumFractionDigits: 0,
    }).format(value ?? 0);

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    const params = new URLSearchParams({
      city: searchForm.city,
      checkIn: searchForm.checkIn,
      checkOut: searchForm.checkOut,
      adults: String(searchForm.adults),
      children: String(searchForm.children),
    });
    navigate(`/search?${params.toString()}`);
  };

  return (
    <div className="home-page" ref={revealRef}>
      <section className="home-hero">
        <div className="container hero-content">
          <h1 className="hero-title animate-rise">Khám phá kỳ nghỉ lý tưởng tại Việt Nam.</h1>
          <p className="hero-subtitle animate-rise stagger-1">
            Tìm khách sạn theo thành phố, ngày lưu trú và số lượng khách với dữ liệu thật từ hệ thống.
          </p>

          <form className="search-bar animate-rise stagger-2" onSubmit={handleSearchSubmit}>
            <div className="search-field">
              <label>ĐỊA ĐIỂM</label>
              <div className="input-group">
                <MapPin size={18} color="#0054b5" />
                <select
                  value={searchForm.city}
                  onChange={(event) => setSearchForm((current) => ({ ...current, city: event.target.value }))}
                >
                  <option value="" disabled>Chọn điểm đến</option>
                  {cities.map((city) => (
                    <option key={city} value={city}>
                      {city}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="search-divider"></div>
            <div className="search-field">
              <label>NGÀY NHẬN PHÒNG</label>
              <div className="input-group">
                <Calendar size={18} color="#0054b5" />
                <input
                  type="date"
                  value={searchForm.checkIn}
                  onChange={(event) => setSearchForm((current) => ({ ...current, checkIn: event.target.value }))}
                />
              </div>
            </div>
            <div className="search-divider"></div>
            <div className="search-field">
              <label>NGÀY TRẢ PHÒNG</label>
              <div className="input-group">
                <Calendar size={18} color="#0054b5" />
                <input
                  type="date"
                  value={searchForm.checkOut}
                  onChange={(event) => setSearchForm((current) => ({ ...current, checkOut: event.target.value }))}
                />
              </div>
            </div>
            <div className="search-divider"></div>
            <div className="search-field">
              <label>NGƯỜI LỚN</label>
              <div className="input-group">
                <User size={18} color="#0054b5" />
                <select
                  value={searchForm.adults}
                  onChange={(event) => setSearchForm((current) => ({ ...current, adults: Number(event.target.value) }))}
                >
                  {[1, 2, 3, 4, 5, 6].map((value) => (
                    <option key={value} value={value}>
                      {value} người lớn
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="search-divider"></div>
            <div className="search-field" style={{ paddingRight: 8 }}>
              <label>TRẺ EM</label>
              <div className="input-group">
                <User size={18} color="#0054b5" />
                <select
                  value={searchForm.children}
                  onChange={(event) => setSearchForm((current) => ({ ...current, children: Number(event.target.value) }))}
                >
                  {[0, 1, 2, 3, 4].map((value) => (
                    <option key={value} value={value}>
                      {value} trẻ em
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <button type="submit" className="btn btn-primary btn-search" aria-label="Tìm kiếm"></button>
          </form>

          <div className="trust-row animate-fade stagger-3">
            <div className="trust-item">
              <div className="trust-icon"><CheckCircle2 size={18} /></div>
              <span>Dữ liệu khách sạn và giá được lấy trực tiếp từ hệ thống</span>
            </div>
            <div className="trust-item">
              <div className="trust-icon"><ShieldCheck size={18} /></div>
              <span>Thanh toán an toàn và kiểm tra phòng trống theo ngày</span>
            </div>
          </div>
        </div>
      </section>

      <section className="container section" data-reveal="up">
        <div className="section-header">
          <div>
            <span className="section-label">Điểm đến tuyển chọn</span>
            <h2 className="section-title">Thành phố nổi bật tại Việt Nam</h2>
          </div>
          <Link to="/search" className="link-view-all">Xem tất cả khách sạn →</Link>
        </div>

        {loading && <div className="card home-status-card">Đang tải nội dung điểm đến...</div>}
        {error && <div className="card home-status-card">{error}</div>}

        {!loading && !error && (
          <div className="destinations-grid">
            {(destinationCards.length ? destinationCards : [{ city: 'Đà Nẵng', count: 0 }]).map((destination, index) => (
              <div
                key={destination.city}
                className="dest-card hover-lift"
                data-reveal="up"
                data-reveal-delay={index + 1}
                style={{
                  backgroundImage: `url(${
                    featuredHotels[index]?.mainImageUrl ||
                    'https://picsum.photos/seed/horizon-fallback/1200/800'
                  })`,
                }}
              >
                <div className="dest-info">
                  <h3>{destination.city}</h3>
                  <p>{destination.count} khách sạn đang hiển thị</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="container section" data-reveal="up">
        <div className="section-header">
          <div>
            <span className="section-label">Khách sạn nổi bật</span>
            <h2 className="section-title">Gợi ý lưu trú nổi bật</h2>
          </div>
        </div>
        <div className="hotels-grid">
          {featuredHotels.map((hotel, index) => (
            <article className="card hotel-card hover-lift" key={hotel.id} data-reveal="up" data-reveal-delay={index + 1}>
              <div className="hotel-img" style={{ backgroundImage: `url(${hotel.mainImageUrl})` }}></div>
              <div className="hotel-body">
                <div className="hotel-rating">
                  <span className="stars">{Array.from({ length: hotel.stars }).map(() => '★').join('')}</span>
                  <span className="rating-text">{hotel.city}</span>
                </div>
                <h3 className="hotel-name">{hotel.name}</h3>
                <p className="hotel-loc">
                  <MapPin size={16} />
                  {hotel.address}, {hotel.city}
                </p>
                <div className="hotel-footer">
                  <div>
                    <span className="price-label">Giá từ mỗi đêm</span>
                    <span className="price-val">{formatCurrency(hotel.basePrice)}</span>
                  </div>
                  <Link to={`/hotel/${hotel.id}`} className="btn btn-primary">Xem phòng</Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="container" style={{ paddingBottom: 84 }} data-reveal="up">
        <div className="promo-banner">
          <div className="promo-content">
            <span className="tag promo-tag">Ưu đãi mùa hè</span>
            <h2 className="promo-title">GIẢM ĐẾN 30%</h2>
            <p className="promo-desc">
              Áp dụng cho nhiều khách sạn biển và nghỉ dưỡng khi bạn đặt sớm cho kỳ nghỉ tiếp theo.
            </p>
            <Link to="/search" className="btn home-promo-btn">Tìm khách sạn ngay</Link>
          </div>
        </div>
      </section>

      <section className="features-shell" data-reveal="up">
        <div className="container section">
          <div className="section-header" style={{ justifyContent: 'center', textAlign: 'center', marginBottom: 56 }}>
            <div>
              <h2 className="section-title">Vì sao chọn Horizon?</h2>
            </div>
          </div>
          <div className="features-grid">
            <div className="feature-item" data-reveal="up" data-reveal-delay="1">
              <div className="feature-icon"><Zap size={26} /></div>
              <h4>Tìm kiếm theo điều kiện thật</h4>
              <p>Lọc khách sạn theo thành phố, ngày nhận trả phòng và số lượng khách lưu trú.</p>
            </div>
            <div className="feature-item" data-reveal="up" data-reveal-delay="2">
              <div className="feature-icon"><ShieldCheck size={26} /></div>
              <h4>Kiểm tra phòng trống</h4>
              <p>Hệ thống kiểm tra số phòng còn lại dựa trên booking đang tồn tại.</p>
            </div>
            <div className="feature-item" data-reveal="up" data-reveal-delay="3">
              <div className="feature-icon"><Clock size={26} /></div>
              <h4>Đặt phòng nhanh chóng</h4>
              <p>Luồng tìm kiếm, chọn phòng, thanh toán và xác nhận được nối liền mạch.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
