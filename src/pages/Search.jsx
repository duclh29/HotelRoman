import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Search as SearchIcon,
  SlidersHorizontal,
  Sparkles,
  Star,
  User,
  Calendar,
} from 'lucide-react';
import './Search.css';
import { apiRequest } from '../lib/api';
import { useScrollReveal } from '../hooks/useScrollReveal';

const SORT_OPTIONS = [
  { value: 'recommended', label: 'Đề xuất tốt nhất' },
  { value: 'priceAsc', label: 'Giá tăng dần' },
  { value: 'priceDesc', label: 'Giá giảm dần' },
  { value: 'starsDesc', label: 'Hạng sao cao nhất' },
];

function getDefaultSearchParams() {
  const checkIn = new Date();
  checkIn.setDate(checkIn.getDate() + 7);
  const checkOut = new Date(checkIn);
  checkOut.setDate(checkOut.getDate() + 2);
  return {
    checkIn: checkIn.toISOString().slice(0, 10),
    checkOut: checkOut.toISOString().slice(0, 10),
  };
}

export default function Search() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const revealRef = useScrollReveal();
  const defaults = useMemo(() => getDefaultSearchParams(), []);
  const [priceRange, setPriceRange] = useState(7000000);
  const [selectedStars, setSelectedStars] = useState([]);
  const [sortBy, setSortBy] = useState('recommended');
  const [hotels, setHotels] = useState([]);
  const [cities, setCities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;
  const [filters, setFilters] = useState({
    city: searchParams.get('city') || '',
    checkIn: searchParams.get('checkIn') || defaults.checkIn,
    checkOut: searchParams.get('checkOut') || defaults.checkOut,
    adults: Number(searchParams.get('adults') || 2),
    children: Number(searchParams.get('children') || 0),
  });

  useEffect(() => {
    let ignore = false;

    async function loadCities() {
      try {
        const cityResponse = await apiRequest('/hotels/cities');
        if (!ignore) {
          setCities(cityResponse ?? []);
          setFilters((current) => ({
            ...current,
            city: current.city || cityResponse?.[0] || '',
          }));
        }
      } catch (fetchError) {
        if (!ignore) {
          setError(fetchError.message);
        }
      }
    }

    loadCities();
    return () => {
      ignore = true;
    };
  }, []);

  useEffect(() => {
    let ignore = false;

    async function loadHotels() {
      try {
        setLoading(true);
        const params = new URLSearchParams();
        if (filters.city) params.set('city', filters.city);
        if (filters.checkIn) params.set('checkIn', filters.checkIn);
        if (filters.checkOut) params.set('checkOut', filters.checkOut);
        params.set('adults', String(filters.adults));
        params.set('children', String(filters.children));
        const data = await apiRequest(`/hotels?${params.toString()}`);
        if (!ignore) {
          setHotels(data ?? []);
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

    if (filters.city) {
      loadHotels();
    }
    return () => {
      ignore = true;
    };
  }, [filters]);

  const toggleStar = (star) => {
    setSelectedStars((current) =>
      current.includes(star) ? current.filter((item) => item !== star) : [...current, star]
    );
  };

  const filteredHotels = useMemo(() => {
    const matchingHotels = hotels.filter((hotel) => {
      const matchesPrice = !hotel.basePrice || hotel.basePrice <= Number(priceRange);
      const matchesStars = selectedStars.length === 0 || selectedStars.includes(hotel.stars);
      return matchesPrice && matchesStars;
    });

    const sortedHotels = [...matchingHotels];
    switch (sortBy) {
      case 'priceAsc':
        sortedHotels.sort((first, second) => (first.basePrice ?? 0) - (second.basePrice ?? 0));
        break;
      case 'priceDesc':
        sortedHotels.sort((first, second) => (second.basePrice ?? 0) - (first.basePrice ?? 0));
        break;
      case 'starsDesc':
        sortedHotels.sort((first, second) => (second.stars ?? 0) - (first.stars ?? 0));
        break;
      default:
        sortedHotels.sort((first, second) => (second.stars ?? 0) - (first.stars ?? 0));
        break;
    }

    return sortedHotels;
  }, [hotels, priceRange, selectedStars, sortBy]);

  useEffect(() => {
    setCurrentPage(1);
  }, [filters, sortBy, priceRange, selectedStars]);

  const totalPages = Math.ceil(filteredHotels.length / itemsPerPage);
  const paginatedHotels = filteredHotels.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const formatCurrency = (value) =>
    new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
      maximumFractionDigits: 0,
    }).format(value ?? 0);

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    const params = new URLSearchParams({
      city: filters.city,
      checkIn: filters.checkIn,
      checkOut: filters.checkOut,
      adults: String(filters.adults),
      children: String(filters.children),
    });
    navigate(`/search?${params.toString()}`);
    setFilters((current) => ({ ...current }));
  };

  const linkQuery = new URLSearchParams({
    checkIn: filters.checkIn,
    checkOut: filters.checkOut,
    adults: String(filters.adults),
    children: String(filters.children),
  }).toString();

  return (
    <div className="search-shell" ref={revealRef}>
      <section className="search-hero">
        <div className="container">
          <div className="search-hero-panel">
            <div className="search-hero-copy animate-rise">
              <span className="search-kicker">Tìm khách sạn tại Việt Nam</span>
              <h1>Chọn thành phố, ngày lưu trú và số lượng khách.</h1>
              <p>
                Kết quả tìm kiếm được lấy từ dữ liệu thật trong hệ thống và lọc theo phòng phù hợp với số khách cùng ngày lưu trú.
              </p>
            </div>

            <form className="search-hero-form animate-rise stagger-1" onSubmit={handleSearchSubmit}>
              <div className="search-hero-input">
                <label>Thành phố</label>
                <div className="search-hero-field">
                  <MapPin size={18} />
                  <select value={filters.city} onChange={(event) => setFilters((current) => ({ ...current, city: event.target.value }))}>
                    {cities.map((city) => (
                      <option key={city} value={city}>{city}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="search-hero-inline">
                <div className="search-hero-input">
                  <label>Nhận phòng</label>
                  <div className="search-hero-field">
                    <Calendar size={18} />
                    <input type="date" value={filters.checkIn} onChange={(event) => setFilters((current) => ({ ...current, checkIn: event.target.value }))} />
                  </div>
                </div>
                <div className="search-hero-input">
                  <label>Trả phòng</label>
                  <div className="search-hero-field">
                    <Calendar size={18} />
                    <input type="date" value={filters.checkOut} onChange={(event) => setFilters((current) => ({ ...current, checkOut: event.target.value }))} />
                  </div>
                </div>
              </div>
              <div className="search-hero-inline">
                <div className="search-hero-input">
                  <label>Người lớn</label>
                  <div className="search-hero-field">
                    <User size={18} />
                    <select value={filters.adults} onChange={(event) => setFilters((current) => ({ ...current, adults: Number(event.target.value) }))}>
                      {[1, 2, 3, 4, 5, 6].map((value) => (
                        <option key={value} value={value}>{value} người lớn</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="search-hero-input">
                  <label>Trẻ em</label>
                  <div className="search-hero-field">
                    <User size={18} />
                    <select value={filters.children} onChange={(event) => setFilters((current) => ({ ...current, children: Number(event.target.value) }))}>
                      {[0, 1, 2, 3, 4].map((value) => (
                        <option key={value} value={value}>{value} trẻ em</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
              <button className="btn btn-primary search-hero-btn" type="submit">
                <SearchIcon size={18} />
                Cập nhật kết quả
              </button>
            </form>
          </div>
        </div>
      </section>

      <section className="search-results-section" data-reveal="up">
        <div className="container">
          <div className="search-toolbar">
            <div>
              <span className="search-meta">KẾT QUẢ ĐÃ LỌC THEO ĐỊA ĐIỂM VÀ LỊCH LƯU TRÚ</span>
              <h2>
                {filteredHotels.length} khách sạn tại {filters.city} cho {filters.adults} người lớn
                {filters.children ? ` và ${filters.children} trẻ em` : ''}
              </h2>
            </div>

            <div className="search-toolbar-actions">
              <div className="search-toolbar-chip">
                <SlidersHorizontal size={16} />
                Giá và hạng sao
              </div>
              <label className="search-sorter">
                <span>Sắp xếp</span>
                <div className="search-sorter-select">
                  <select value={sortBy} onChange={(event) => setSortBy(event.target.value)}>
                    {SORT_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>{option.label}</option>
                    ))}
                  </select>
                  <ChevronDown size={16} />
                </div>
              </label>
            </div>
          </div>

          <div className="search-grid">
            <aside className="search-sidebar" data-reveal="left">
              <div className="filter-card">
                <div className="filter-card-header">
                  <span className="filter-kicker">Khoảng giá</span>
                  <h3>Giá mỗi đêm</h3>
                </div>
                <input
                  type="range"
                  min="0"
                  max="10000000"
                  step="250000"
                  value={priceRange}
                  onChange={(event) => setPriceRange(event.target.value)}
                  className="search-range"
                />
                <div className="filter-range-values">
                  <span>0đ</span>
                  <strong>{formatCurrency(priceRange)}</strong>
                </div>
              </div>

              <div className="filter-card">
                <div className="filter-card-header">
                  <span className="filter-kicker">Hạng sao</span>
                  <h3>Lọc theo phân khúc</h3>
                </div>
                <div className="star-filter-list">
                  {[5, 4, 3, 2, 1].map((star) => (
                    <label key={star} className="star-filter-item">
                      <input type="checkbox" checked={selectedStars.includes(star)} onChange={() => toggleStar(star)} />
                      <span className="star-filter-box" />
                      <span className="star-filter-label">
                        {Array.from({ length: star }).map((_, index) => (
                          <Star key={`${star}-${index}`} size={14} fill="currentColor" />
                        ))}
                        <em>{star} sao</em>
                      </span>
                      <span className="star-filter-count">{hotels.filter((hotel) => hotel.stars === star).length}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="filter-card accent">
                <span className="filter-kicker">Thông tin tìm kiếm</span>
                <h3>Lọc theo điều kiện thật</h3>
                <ul className="signal-list">
                  <li>Địa điểm: {filters.city}</li>
                  <li>Nhận phòng: {filters.checkIn}</li>
                  <li>Trả phòng: {filters.checkOut}</li>
                  <li>Số khách: {filters.adults + filters.children}</li>
                </ul>
              </div>
            </aside>

            <div className="search-results-list" data-reveal="right">
              {loading && <div className="search-feedback-card">Đang tải danh sách khách sạn...</div>}
              {!loading && error && <div className="search-feedback-card">{error}</div>}

              {!loading && !error && paginatedHotels.map((hotel, index) => (
                <article key={hotel.id} className="hotel-result-card hover-lift" data-reveal="up" data-reveal-delay={Math.min(index + 1, 4)}>
                  <div className="hotel-result-media" style={{ backgroundImage: `url(${hotel.mainImageUrl})` }}>
                    <div className="hotel-result-badge">Đang còn phòng phù hợp</div>
                  </div>

                  <div className="hotel-result-content">
                    <div className="hotel-result-topline">
                      <div className="hotel-result-rating">
                        {Array.from({ length: hotel.stars ?? 0 }).map((_, starIndex) => (
                          <Star key={`${hotel.id}-${starIndex}`} size={14} fill="currentColor" />
                        ))}
                      </div>
                      <span>{hotel.category || 'Khách sạn cao cấp'}</span>
                    </div>

                    <h3>{hotel.name}</h3>
                    <p className="hotel-result-location">
                      <MapPin size={15} />
                      {[hotel.address, hotel.city].filter(Boolean).join(', ')}
                    </p>
                    <p className="hotel-result-description">{hotel.description}</p>

                    <div className="hotel-result-tags">
                      {[hotel.city, `${hotel.stars} sao`, 'Có ảnh thật', 'Phù hợp lịch hiện tại']
                        .filter(Boolean)
                        .map((tag) => (
                          <span key={`${hotel.id}-${tag}`} className="tag">{tag}</span>
                        ))}
                    </div>
                  </div>

                  <div className="hotel-result-pricing">
                    <span className="hotel-result-price-label">Từ mỗi đêm</span>
                    <div className="hotel-result-price">{formatCurrency(hotel.basePrice)}</div>
                    <p>Giá hiển thị theo phòng phù hợp với điều kiện tìm kiếm hiện tại.</p>
                    <Link
                      to={`/hotel/${hotel.id}?${linkQuery}`}
                      state={{ checkIn: filters.checkIn, checkOut: filters.checkOut, adults: filters.adults, children: filters.children }}
                      className="btn btn-primary hotel-result-button"
                    >
                      Xem chi tiết
                    </Link>
                  </div>
                </article>
              ))}

              {!loading && !error && filteredHotels.length === 0 && (
                <div className="search-feedback-card">
                  Hiện chưa có khách sạn phù hợp với thành phố, ngày lưu trú và số khách bạn đã chọn.
                </div>
              )}

              {totalPages > 1 && (
                <div className="search-pagination">
                  <button 
                    type="button" 
                    className="search-page-btn" 
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                  >
                    <ChevronLeft size={16} />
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
                    <ChevronRight size={16} />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
