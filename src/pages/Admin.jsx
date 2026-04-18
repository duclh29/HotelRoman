import React, { useEffect, useMemo, useState } from 'react';
import {
  BedDouble,
  Building2,
  CalendarDays,
  CreditCard,
  Hotel,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';
import './Admin.css';
import { apiRequest } from '../lib/api';

const defaultHotelForm = {
  name: '',
  category: '',
  stars: 5,
  city: '',
  address: '',
  country: 'Việt Nam',
  description: '',
  policies: '',
  contactPhone: '',
  contactEmail: '',
  basePrice: '',
  mainImageUrl: '',
};

const defaultRoomForm = {
  hotelId: '',
  name: '',
  type: '',
  quantity: 1,
  capacityAdults: 2,
  capacityChildren: 0,
  sizeSqm: 30,
  viewType: '',
  bedType: '',
  pricePerNight: '',
  status: 'ACTIVE',
  mainImageUrl: '',
};

const defaultBookingForm = {
  roomId: '',
  guestName: '',
  guestPhone: '',
  guestEmail: '',
  checkIn: '',
  checkOut: '',
  adults: 2,
  children: 0,
  subTotal: '',
  taxes: '',
  serviceFees: 0,
  totalPrice: '',
  status: 'PENDING',
  specialRequests: '',
};

export default function Admin() {
  const [hotels, setHotels] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [hotelForm, setHotelForm] = useState(defaultHotelForm);
  const [roomForm, setRoomForm] = useState(defaultRoomForm);
  const [bookingForm, setBookingForm] = useState(defaultBookingForm);
  const [editingHotelId, setEditingHotelId] = useState(null);
  const [editingRoomId, setEditingRoomId] = useState(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      setLoading(true);
      const [hotelData, roomData, bookingData] = await Promise.all([
        apiRequest('/admin/hotels'),
        apiRequest('/admin/rooms'),
        apiRequest('/admin/bookings'),
      ]);
      setHotels(hotelData);
      setRooms(roomData);
      setBookings(bookingData);
      setError('');
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const formatCurrency = (value) =>
    new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
      maximumFractionDigits: 0,
    }).format(value ?? 0);

  const dashboardStats = useMemo(() => {
    const totalRevenue = bookings.reduce((sum, booking) => sum + (booking.totalPrice ?? 0), 0);
    const pendingBookings = bookings.filter((booking) => booking.status === 'PENDING').length;
    return [
      {
        label: 'Khách sạn',
        value: hotels.length,
        meta: 'Danh mục lưu trú đang quản lý',
        icon: Hotel,
      },
      {
        label: 'Phòng',
        value: rooms.length,
        meta: 'Tổng số loại phòng đã cấu hình',
        icon: BedDouble,
      },
      {
        label: 'Booking',
        value: bookings.length,
        meta: `${pendingBookings} booking đang chờ xử lý`,
        icon: CalendarDays,
      },
      {
        label: 'Doanh thu',
        value: formatCurrency(totalRevenue),
        meta: 'Tổng giá trị booking hiện có',
        icon: CreditCard,
      },
    ];
  }, [bookings, hotels.length, rooms.length]);

  const handleHotelSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setMessage('');
    try {
      const path = editingHotelId ? `/admin/hotels/${editingHotelId}` : '/admin/hotels';
      const method = editingHotelId ? 'PUT' : 'POST';
      await apiRequest(path, {
        method,
        body: JSON.stringify({
          ...hotelForm,
          stars: Number(hotelForm.stars),
          basePrice: Number(hotelForm.basePrice),
        }),
      });
      setHotelForm(defaultHotelForm);
      setEditingHotelId(null);
      setMessage(editingHotelId ? 'Cập nhật khách sạn thành công.' : 'Thêm khách sạn thành công.');
      await loadData();
    } catch (submitError) {
      setError(submitError.message);
    }
  };

  const handleRoomSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setMessage('');
    try {
      const path = editingRoomId ? `/admin/rooms/${editingRoomId}` : '/admin/rooms';
      const method = editingRoomId ? 'PUT' : 'POST';
      await apiRequest(path, {
        method,
        body: JSON.stringify({
          ...roomForm,
          hotelId: Number(roomForm.hotelId),
          quantity: Number(roomForm.quantity),
          capacityAdults: Number(roomForm.capacityAdults),
          capacityChildren: Number(roomForm.capacityChildren),
          sizeSqm: Number(roomForm.sizeSqm),
          pricePerNight: Number(roomForm.pricePerNight),
        }),
      });
      setRoomForm(defaultRoomForm);
      setEditingRoomId(null);
      setMessage(editingRoomId ? 'Cập nhật phòng thành công.' : 'Thêm phòng thành công.');
      await loadData();
    } catch (submitError) {
      setError(submitError.message);
    }
  };

  const handleBookingSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setMessage('');
    try {
      await apiRequest('/admin/bookings', {
        method: 'POST',
        body: JSON.stringify({
          ...bookingForm,
          roomId: Number(bookingForm.roomId),
          adults: Number(bookingForm.adults),
          children: Number(bookingForm.children),
          subTotal: Number(bookingForm.subTotal),
          taxes: Number(bookingForm.taxes),
          serviceFees: Number(bookingForm.serviceFees),
          totalPrice: Number(bookingForm.totalPrice),
        }),
      });
      setBookingForm(defaultBookingForm);
      setMessage('Tạo booking thành công.');
      await loadData();
    } catch (submitError) {
      setError(submitError.message);
    }
  };

  const deleteItem = async (path, successMessage) => {
    if (!window.confirm('Bạn có chắc muốn xóa mục này?')) {
      return;
    }
    try {
      await apiRequest(path, { method: 'DELETE' });
      setMessage(successMessage);
      setError('');
      await loadData();
    } catch (deleteError) {
      setError(deleteError.message);
    }
  };

  const updateBookingStatus = async (id, status) => {
    try {
      await apiRequest(`/admin/bookings/${id}/status`, {
        method: 'PUT',
        body: JSON.stringify({ status }),
      });
      setMessage('Cập nhật trạng thái booking thành công.');
      await loadData();
    } catch (updateError) {
      setError(updateError.message);
    }
  };

  return (
    <div className="admin-shell">
      <div className="container admin-page">
        <section className="admin-hero">
          <div className="admin-hero-copy">
            <span className="admin-kicker">Horizon operations</span>
            <h1>Bảng điều khiển quản trị khách sạn với giao diện đồng bộ toàn website.</h1>
            <p>
              Khu vực này giữ nguyên các nghiệp vụ CRUD hiện có cho khách sạn, phòng và booking, nhưng
              được thiết kế lại theo phong cách premium giống phần public site.
            </p>
          </div>

          <div className="admin-hero-card">
            <div className="admin-hero-badge">
              <Building2 size={18} />
              Live management
            </div>
            <strong>Quản trị dữ liệu thật</strong>
            <span>API admin đang thao tác trực tiếp với dữ liệu backend của hệ thống.</span>
          </div>
        </section>

        <section className="admin-stats-grid">
          {dashboardStats.map((stat) => {
            const Icon = stat.icon;
            return (
              <article key={stat.label} className="admin-stat-card">
                <div className="admin-stat-icon">
                  <Icon size={18} />
                </div>
                <span className="admin-stat-label">{stat.label}</span>
                <strong>{stat.value}</strong>
                <p>{stat.meta}</p>
              </article>
            );
          })}
        </section>

        {(message || error) && (
          <div className={`admin-message ${error ? 'error' : 'success'}`}>{error || message}</div>
        )}

        {loading && <div className="admin-loading-card">Đang tải dữ liệu quản trị...</div>}

        {!loading && (
          <>
            <section className="admin-form-grid-shell">
              <article className="admin-panel">
                <div className="admin-panel-head">
                  <div>
                    <span className="admin-panel-kicker">Hotel editor</span>
                    <h2>{editingHotelId ? 'Cập nhật khách sạn' : 'Tạo khách sạn mới'}</h2>
                  </div>
                  <div className="admin-head-icon">
                    {editingHotelId ? <Pencil size={18} /> : <Plus size={18} />}
                  </div>
                </div>

                <form className="admin-form" onSubmit={handleHotelSubmit}>
                  <div className="admin-field">
                    <label>Tên khách sạn</label>
                    <input
                      placeholder="Ví dụ: Horizon Riverside Retreat"
                      value={hotelForm.name}
                      onChange={(event) =>
                        setHotelForm((current) => ({ ...current, name: event.target.value }))
                      }
                      required
                    />
                  </div>

                  <div className="admin-form-grid two">
                    <div className="admin-field">
                      <label>Loại hình</label>
                      <input
                        placeholder="Luxury Resort, Boutique Hotel..."
                        value={hotelForm.category}
                        onChange={(event) =>
                          setHotelForm((current) => ({ ...current, category: event.target.value }))
                        }
                      />
                    </div>
                    <div className="admin-field">
                      <label>Số sao</label>
                      <input
                        type="number"
                        min="1"
                        max="5"
                        value={hotelForm.stars}
                        onChange={(event) =>
                          setHotelForm((current) => ({ ...current, stars: event.target.value }))
                        }
                        required
                      />
                    </div>
                  </div>

                  <div className="admin-form-grid two">
                    <div className="admin-field">
                      <label>Thành phố</label>
                      <input
                        placeholder="Đà Nẵng"
                        value={hotelForm.city}
                        onChange={(event) =>
                          setHotelForm((current) => ({ ...current, city: event.target.value }))
                        }
                      />
                    </div>
                    <div className="admin-field">
                      <label>Quốc gia</label>
                      <input
                        value={hotelForm.country}
                        onChange={(event) =>
                          setHotelForm((current) => ({ ...current, country: event.target.value }))
                        }
                      />
                    </div>
                  </div>

                  <div className="admin-field">
                    <label>Địa chỉ</label>
                    <input
                      placeholder="Số nhà, đường, khu vực"
                      value={hotelForm.address}
                      onChange={(event) =>
                        setHotelForm((current) => ({ ...current, address: event.target.value }))
                      }
                    />
                  </div>

                  <div className="admin-field">
                    <label>Mô tả</label>
                    <textarea
                      rows={4}
                      placeholder="Mô tả tổng quan cho khách sạn"
                      value={hotelForm.description}
                      onChange={(event) =>
                        setHotelForm((current) => ({ ...current, description: event.target.value }))
                      }
                    />
                  </div>

                  <div className="admin-field">
                    <label>Chính sách</label>
                    <textarea
                      rows={3}
                      placeholder="Check-in, hủy phòng, chính sách hút thuốc..."
                      value={hotelForm.policies}
                      onChange={(event) =>
                        setHotelForm((current) => ({ ...current, policies: event.target.value }))
                      }
                    />
                  </div>

                  <div className="admin-form-grid two">
                    <div className="admin-field">
                      <label>Điện thoại</label>
                      <input
                        placeholder="0123 456 789"
                        value={hotelForm.contactPhone}
                        onChange={(event) =>
                          setHotelForm((current) => ({ ...current, contactPhone: event.target.value }))
                        }
                      />
                    </div>
                    <div className="admin-field">
                      <label>Email</label>
                      <input
                        placeholder="stay@hotel.com"
                        value={hotelForm.contactEmail}
                        onChange={(event) =>
                          setHotelForm((current) => ({ ...current, contactEmail: event.target.value }))
                        }
                      />
                    </div>
                  </div>

                  <div className="admin-form-grid two">
                    <div className="admin-field">
                      <label>Giá cơ bản</label>
                      <input
                        type="number"
                        min="0"
                        placeholder="2500000"
                        value={hotelForm.basePrice}
                        onChange={(event) =>
                          setHotelForm((current) => ({ ...current, basePrice: event.target.value }))
                        }
                        required
                      />
                    </div>
                    <div className="admin-field">
                      <label>Ảnh chính</label>
                      <input
                        placeholder="https://..."
                        value={hotelForm.mainImageUrl}
                        onChange={(event) =>
                          setHotelForm((current) => ({ ...current, mainImageUrl: event.target.value }))
                        }
                      />
                    </div>
                  </div>

                  <div className="admin-actions">
                    <button type="submit" className="btn btn-primary">
                      {editingHotelId ? 'Lưu khách sạn' : 'Thêm khách sạn'}
                    </button>
                    {editingHotelId && (
                      <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={() => {
                          setEditingHotelId(null);
                          setHotelForm(defaultHotelForm);
                        }}
                      >
                        Hủy
                      </button>
                    )}
                  </div>
                </form>
              </article>

              <article className="admin-panel">
                <div className="admin-panel-head">
                  <div>
                    <span className="admin-panel-kicker">Room editor</span>
                    <h2>{editingRoomId ? 'Cập nhật phòng' : 'Tạo loại phòng mới'}</h2>
                  </div>
                  <div className="admin-head-icon">
                    {editingRoomId ? <Pencil size={18} /> : <Plus size={18} />}
                  </div>
                </div>

                <form className="admin-form" onSubmit={handleRoomSubmit}>
                  <div className="admin-field">
                    <label>Khách sạn</label>
                    <select
                      value={roomForm.hotelId}
                      onChange={(event) =>
                        setRoomForm((current) => ({ ...current, hotelId: event.target.value }))
                      }
                      required
                    >
                      <option value="">Chọn khách sạn</option>
                      {hotels.map((hotel) => (
                        <option key={hotel.id} value={hotel.id}>
                          {hotel.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="admin-field">
                    <label>Tên phòng</label>
                    <input
                      placeholder="Ocean Suite, Deluxe Twin..."
                      value={roomForm.name}
                      onChange={(event) =>
                        setRoomForm((current) => ({ ...current, name: event.target.value }))
                      }
                      required
                    />
                  </div>

                  <div className="admin-form-grid two">
                    <div className="admin-field">
                      <label>Loại phòng</label>
                      <input
                        placeholder="Suite, Deluxe..."
                        value={roomForm.type}
                        onChange={(event) =>
                          setRoomForm((current) => ({ ...current, type: event.target.value }))
                        }
                      />
                    </div>
                    <div className="admin-field">
                      <label>Trạng thái</label>
                      <input
                        placeholder="ACTIVE"
                        value={roomForm.status}
                        onChange={(event) =>
                          setRoomForm((current) => ({ ...current, status: event.target.value }))
                        }
                      />
                    </div>
                  </div>

                  <div className="admin-form-grid two">
                    <div className="admin-field">
                      <label>Số lượng</label>
                      <input
                        type="number"
                        min="0"
                        value={roomForm.quantity}
                        onChange={(event) =>
                          setRoomForm((current) => ({ ...current, quantity: event.target.value }))
                        }
                      />
                    </div>
                    <div className="admin-field">
                      <label>Người lớn</label>
                      <input
                        type="number"
                        min="1"
                        value={roomForm.capacityAdults}
                        onChange={(event) =>
                          setRoomForm((current) => ({
                            ...current,
                            capacityAdults: event.target.value,
                          }))
                        }
                      />
                    </div>
                  </div>

                  <div className="admin-form-grid two">
                    <div className="admin-field">
                      <label>Trẻ em</label>
                      <input
                        type="number"
                        min="0"
                        value={roomForm.capacityChildren}
                        onChange={(event) =>
                          setRoomForm((current) => ({
                            ...current,
                            capacityChildren: event.target.value,
                          }))
                        }
                      />
                    </div>
                    <div className="admin-field">
                      <label>Diện tích m²</label>
                      <input
                        type="number"
                        min="0"
                        value={roomForm.sizeSqm}
                        onChange={(event) =>
                          setRoomForm((current) => ({ ...current, sizeSqm: event.target.value }))
                        }
                      />
                    </div>
                  </div>

                  <div className="admin-form-grid two">
                    <div className="admin-field">
                      <label>View</label>
                      <input
                        placeholder="Ocean View"
                        value={roomForm.viewType}
                        onChange={(event) =>
                          setRoomForm((current) => ({ ...current, viewType: event.target.value }))
                        }
                      />
                    </div>
                    <div className="admin-field">
                      <label>Loại giường</label>
                      <input
                        placeholder="King bed"
                        value={roomForm.bedType}
                        onChange={(event) =>
                          setRoomForm((current) => ({ ...current, bedType: event.target.value }))
                        }
                      />
                    </div>
                  </div>

                  <div className="admin-form-grid two">
                    <div className="admin-field">
                      <label>Giá mỗi đêm</label>
                      <input
                        type="number"
                        min="0"
                        value={roomForm.pricePerNight}
                        onChange={(event) =>
                          setRoomForm((current) => ({
                            ...current,
                            pricePerNight: event.target.value,
                          }))
                        }
                        required
                      />
                    </div>
                    <div className="admin-field">
                      <label>Ảnh phòng</label>
                      <input
                        placeholder="https://..."
                        value={roomForm.mainImageUrl}
                        onChange={(event) =>
                          setRoomForm((current) => ({
                            ...current,
                            mainImageUrl: event.target.value,
                          }))
                        }
                      />
                    </div>
                  </div>

                  <div className="admin-actions">
                    <button type="submit" className="btn btn-primary">
                      {editingRoomId ? 'Lưu phòng' : 'Thêm phòng'}
                    </button>
                    {editingRoomId && (
                      <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={() => {
                          setEditingRoomId(null);
                          setRoomForm(defaultRoomForm);
                        }}
                      >
                        Hủy
                      </button>
                    )}
                  </div>
                </form>
              </article>
            </section>

            <section className="admin-panel admin-booking-panel">
              <div className="admin-panel-head">
                <div>
                  <span className="admin-panel-kicker">Booking creation</span>
                  <h2>Tạo booking thủ công</h2>
                </div>
                <div className="admin-head-icon">
                  <Plus size={18} />
                </div>
              </div>

              <form className="admin-form" onSubmit={handleBookingSubmit}>
                <div className="admin-form-grid three">
                  <div className="admin-field">
                    <label>Phòng</label>
                    <select
                      value={bookingForm.roomId}
                      onChange={(event) =>
                        setBookingForm((current) => ({ ...current, roomId: event.target.value }))
                      }
                      required
                    >
                      <option value="">Chọn phòng</option>
                      {rooms.map((room) => (
                        <option key={room.id} value={room.id}>
                          {room.hotelName} · {room.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="admin-field">
                    <label>Tên khách</label>
                    <input
                      placeholder="Nguyễn Văn A"
                      value={bookingForm.guestName}
                      onChange={(event) =>
                        setBookingForm((current) => ({ ...current, guestName: event.target.value }))
                      }
                      required
                    />
                  </div>
                  <div className="admin-field">
                    <label>Số điện thoại</label>
                    <input
                      placeholder="0123 456 789"
                      value={bookingForm.guestPhone}
                      onChange={(event) =>
                        setBookingForm((current) => ({ ...current, guestPhone: event.target.value }))
                      }
                      required
                    />
                  </div>
                </div>

                <div className="admin-form-grid three">
                  <div className="admin-field">
                    <label>Email</label>
                    <input
                      type="email"
                      placeholder="guest@email.com"
                      value={bookingForm.guestEmail}
                      onChange={(event) =>
                        setBookingForm((current) => ({ ...current, guestEmail: event.target.value }))
                      }
                      required
                    />
                  </div>
                  <div className="admin-field">
                    <label>Nhận phòng</label>
                    <input
                      type="date"
                      value={bookingForm.checkIn}
                      onChange={(event) =>
                        setBookingForm((current) => ({ ...current, checkIn: event.target.value }))
                      }
                      required
                    />
                  </div>
                  <div className="admin-field">
                    <label>Trả phòng</label>
                    <input
                      type="date"
                      value={bookingForm.checkOut}
                      onChange={(event) =>
                        setBookingForm((current) => ({ ...current, checkOut: event.target.value }))
                      }
                      required
                    />
                  </div>
                </div>

                <div className="admin-form-grid four">
                  <div className="admin-field">
                    <label>Người lớn</label>
                    <input
                      type="number"
                      min="1"
                      value={bookingForm.adults}
                      onChange={(event) =>
                        setBookingForm((current) => ({ ...current, adults: event.target.value }))
                      }
                    />
                  </div>
                  <div className="admin-field">
                    <label>Trẻ em</label>
                    <input
                      type="number"
                      min="0"
                      value={bookingForm.children}
                      onChange={(event) =>
                        setBookingForm((current) => ({ ...current, children: event.target.value }))
                      }
                    />
                  </div>
                  <div className="admin-field">
                    <label>Tiền phòng</label>
                    <input
                      type="number"
                      min="0"
                      value={bookingForm.subTotal}
                      onChange={(event) =>
                        setBookingForm((current) => ({ ...current, subTotal: event.target.value }))
                      }
                      required
                    />
                  </div>
                  <div className="admin-field">
                    <label>Thuế</label>
                    <input
                      type="number"
                      min="0"
                      value={bookingForm.taxes}
                      onChange={(event) =>
                        setBookingForm((current) => ({ ...current, taxes: event.target.value }))
                      }
                      required
                    />
                  </div>
                </div>

                <div className="admin-form-grid three">
                  <div className="admin-field">
                    <label>Phí dịch vụ</label>
                    <input
                      type="number"
                      min="0"
                      value={bookingForm.serviceFees}
                      onChange={(event) =>
                        setBookingForm((current) => ({ ...current, serviceFees: event.target.value }))
                      }
                    />
                  </div>
                  <div className="admin-field">
                    <label>Tổng tiền</label>
                    <input
                      type="number"
                      min="0"
                      value={bookingForm.totalPrice}
                      onChange={(event) =>
                        setBookingForm((current) => ({ ...current, totalPrice: event.target.value }))
                      }
                      required
                    />
                  </div>
                  <div className="admin-field">
                    <label>Trạng thái</label>
                    <select
                      value={bookingForm.status}
                      onChange={(event) =>
                        setBookingForm((current) => ({ ...current, status: event.target.value }))
                      }
                    >
                      {['PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED'].map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="admin-field">
                  <label>Yêu cầu đặc biệt</label>
                  <textarea
                    rows={3}
                    placeholder="Late check-in, phòng yên tĩnh..."
                    value={bookingForm.specialRequests}
                    onChange={(event) =>
                      setBookingForm((current) => ({
                        ...current,
                        specialRequests: event.target.value,
                      }))
                    }
                  />
                </div>

                <div className="admin-actions">
                  <button type="submit" className="btn btn-primary">
                    Tạo booking
                  </button>
                </div>
              </form>
            </section>

            <section className="admin-table-section">
              <article className="admin-panel">
                <div className="admin-panel-head">
                  <div>
                    <span className="admin-panel-kicker">Inventory</span>
                    <h2>Danh sách khách sạn</h2>
                  </div>
                </div>

                <div className="admin-table-wrap">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Tên</th>
                        <th>Thành phố</th>
                        <th>Giá cơ bản</th>
                        <th>Thao tác</th>
                      </tr>
                    </thead>
                    <tbody>
                      {hotels.map((hotel) => (
                        <tr key={hotel.id}>
                          <td>{hotel.id}</td>
                          <td>{hotel.name}</td>
                          <td>{hotel.city}</td>
                          <td>{formatCurrency(hotel.basePrice)}</td>
                          <td className="admin-row-actions">
                            <button
                              type="button"
                              className="admin-icon-action"
                              onClick={() => {
                                setEditingHotelId(hotel.id);
                                setHotelForm({ ...hotel, description: '', policies: '' });
                              }}
                            >
                              <Pencil size={16} />
                              Sửa
                            </button>
                            <button
                              type="button"
                              className="admin-icon-action danger"
                              onClick={() =>
                                deleteItem(`/admin/hotels/${hotel.id}`, 'Đã xóa khách sạn.')
                              }
                            >
                              <Trash2 size={16} />
                              Xóa
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </article>

              <article className="admin-panel">
                <div className="admin-panel-head">
                  <div>
                    <span className="admin-panel-kicker">Room library</span>
                    <h2>Danh sách phòng</h2>
                  </div>
                </div>

                <div className="admin-table-wrap">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Khách sạn</th>
                        <th>Phòng</th>
                        <th>Giá</th>
                        <th>Trạng thái</th>
                        <th>Thao tác</th>
                      </tr>
                    </thead>
                    <tbody>
                      {rooms.map((room) => (
                        <tr key={room.id}>
                          <td>{room.id}</td>
                          <td>{room.hotelName}</td>
                          <td>{room.name}</td>
                          <td>{formatCurrency(room.pricePerNight)}</td>
                          <td>
                            <span className="admin-status-pill">{room.status}</span>
                          </td>
                          <td className="admin-row-actions">
                            <button
                              type="button"
                              className="admin-icon-action"
                              onClick={() => {
                                setEditingRoomId(room.id);
                                setRoomForm({ ...room, hotelId: room.hotelId });
                              }}
                            >
                              <Pencil size={16} />
                              Sửa
                            </button>
                            <button
                              type="button"
                              className="admin-icon-action danger"
                              onClick={() => deleteItem(`/admin/rooms/${room.id}`, 'Đã xóa phòng.')}
                            >
                              <Trash2 size={16} />
                              Xóa
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </article>

              <article className="admin-panel admin-panel-full">
                <div className="admin-panel-head">
                  <div>
                    <span className="admin-panel-kicker">Reservation queue</span>
                    <h2>Danh sách booking</h2>
                  </div>
                </div>

                <div className="admin-table-wrap">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Mã</th>
                        <th>Khách</th>
                        <th>Phòng</th>
                        <th>Nhận / trả</th>
                        <th>Tổng tiền</th>
                        <th>Trạng thái</th>
                        <th>Thao tác</th>
                      </tr>
                    </thead>
                    <tbody>
                      {bookings.map((booking) => (
                        <tr key={booking.id}>
                          <td>{booking.bookingReference}</td>
                          <td>{booking.guestName}</td>
                          <td>
                            {booking.hotelName} · {booking.roomName}
                          </td>
                          <td>
                            {booking.checkIn} → {booking.checkOut}
                          </td>
                          <td>{formatCurrency(booking.totalPrice)}</td>
                          <td>
                            <select
                              value={booking.status}
                              onChange={(event) => updateBookingStatus(booking.id, event.target.value)}
                            >
                              {['PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED'].map((status) => (
                                <option key={status} value={status}>
                                  {status}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="admin-row-actions">
                            <button
                              type="button"
                              className="admin-icon-action danger"
                              onClick={() =>
                                deleteItem(`/admin/bookings/${booking.id}`, 'Đã xóa booking.')
                              }
                            >
                              <Trash2 size={16} />
                              Xóa
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </article>
            </section>
          </>
        )}
      </div>
    </div>
  );
}
