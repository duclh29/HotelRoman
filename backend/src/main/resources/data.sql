DELETE FROM booking_services;
DELETE FROM payments;
DELETE FROM booking_details;
DELETE FROM bookings;
DELETE FROM room_availability;
DELETE FROM room_images;
DELETE FROM room_amenities;
DELETE FROM rooms;
DELETE FROM hotel_images;
DELETE FROM hotel_amenities;
DELETE FROM reviews;
DELETE FROM wishlists;
DELETE FROM notifications;
DELETE FROM services;
DELETE FROM coupons;
DELETE FROM amenities;
DELETE FROM hotels;
DELETE FROM users;

INSERT INTO users (id, username, password, email, phone_number, first_name, last_name, role, is_email_verified, is_active)
VALUES
  (1, 'admin', '$2a$10$vI8aWBnW3fID.ZQ4/zo1G.6I8n7Y1M6E4J8gkWZ6z6YQQfD4dS9hO', 'admin@horizon.vn', '0900000001', 'Quản', 'Trị', 'ROLE_ADMIN', TRUE, TRUE),
  (2, 'user1', '$2a$10$vI8aWBnW3fID.ZQ4/zo1G.6I8n7Y1M6E4J8gkWZ6z6YQQfD4dS9hO', 'lan.nguyen@horizon.vn', '0900000002', 'Lan', 'Nguyễn', 'ROLE_USER', TRUE, TRUE),
  (3, 'user2', '$2a$10$vI8aWBnW3fID.ZQ4/zo1G.6I8n7Y1M6E4J8gkWZ6z6YQQfD4dS9hO', 'minh.tran@horizon.vn', '0900000003', 'Minh', 'Trần', 'ROLE_USER', TRUE, TRUE);

INSERT INTO amenities (id, name, icon, type)
VALUES
  (1, 'WiFi tốc độ cao', 'wifi', 'HOTEL'),
  (2, 'Hồ bơi ngoài trời', 'pool', 'HOTEL'),
  (3, 'Spa thư giãn', 'sparkles', 'HOTEL'),
  (4, 'Bữa sáng buffet', 'utensils', 'ROOM'),
  (5, 'View biển', 'eye', 'ROOM'),
  (6, 'Xe đưa đón sân bay', 'car', 'HOTEL'),
  (7, 'Phòng gym', 'dumbbell', 'HOTEL'),
  (8, 'Ban công riêng', 'sun', 'ROOM'),
  (9, 'Bồn tắm nằm', 'bath', 'ROOM'),
  (10, 'Khu vui chơi trẻ em', 'party-popper', 'HOTEL');

INSERT INTO hotels (id, name, category, stars, city, address, country, description, policies, contact_phone, contact_email, check_in_time, check_out_time, base_price, main_image_url)
VALUES
  (1, 'Horizon Danang Beach Resort', 'Resort', 5, 'Đà Nẵng', '120 Võ Nguyên Giáp, Ngũ Hành Sơn', 'Việt Nam', 'Khu nghỉ dưỡng sát biển với hồ bơi vô cực, không gian mở và phòng nghỉ hướng biển hiện đại.', 'Nhận phòng từ 14:00, trả phòng trước 12:00. Hủy miễn phí trước 72 giờ.', '0236123456', 'danang@horizon.vn', '14:00:00', '12:00:00', 2650000.00, 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1600&q=80'),
  (2, 'Horizon Hanoi Grand', 'Boutique Hotel', 4, 'Hà Nội', '88 Lý Thường Kiệt, Hoàn Kiếm', 'Việt Nam', 'Khách sạn trung tâm thuận tiện cho công tác và nghỉ dưỡng, kết hợp thiết kế thanh lịch và dịch vụ chỉn chu.', 'Nhận phòng từ 14:00, trả phòng trước 12:00. Hủy miễn phí trước 48 giờ.', '0243988888', 'hanoi@horizon.vn', '14:00:00', '12:00:00', 1850000.00, 'https://images.unsplash.com/photo-1542314831-c6a4d14ca2ad?w=1600&q=80'),
  (3, 'Horizon Saigon Central', 'City Hotel', 4, 'TP Hồ Chí Minh', '18 Nguyễn Huệ, Quận 1', 'Việt Nam', 'Khách sạn thành phố với tầm nhìn skyline, phù hợp cho chuyến đi ngắn ngày và khách công tác.', 'Nhận phòng từ 14:00, trả phòng trước 12:00. Hỗ trợ check-in muộn theo yêu cầu.', '0283822222', 'saigon@horizon.vn', '14:00:00', '12:00:00', 2100000.00, 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=1600&q=80'),
  (4, 'Horizon Nha Trang Bay', 'Beachfront Hotel', 5, 'Nha Trang', '52 Trần Phú, Lộc Thọ', 'Việt Nam', 'Không gian biển cao cấp với dải phòng suite, ban công lớn và khu ẩm thực nhìn ra vịnh Nha Trang.', 'Nhận phòng từ 15:00, trả phòng trước 12:00. Không hút thuốc trong phòng.', '0258355555', 'nhatrang@horizon.vn', '15:00:00', '12:00:00', 2950000.00, 'https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?w=1600&q=80'),
  (5, 'Horizon Dalat Hideaway', 'Mountain Retreat', 4, 'Đà Lạt', '15 Đặng Thái Thân, Phường 3', 'Việt Nam', 'Khách sạn ẩn mình trong rừng thông với phong cách ấm cúng, nhiều góc ngắm cảnh và dịch vụ trà chiều.', 'Nhận phòng từ 14:00, trả phòng trước 12:00. Yên tĩnh sau 22:00.', '0263355777', 'dalat@horizon.vn', '14:00:00', '12:00:00', 1750000.00, 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=1600&q=80'),
  (6, 'Horizon Phu Quoc Escape', 'Island Resort', 5, 'Phú Quốc', 'Bãi Trường, Dương Tơ', 'Việt Nam', 'Resort nghỉ dưỡng riêng tư với villa hồ bơi, bãi biển riêng và trải nghiệm sunset dining.', 'Nhận phòng từ 15:00, trả phòng trước 12:00. Hủy miễn phí trước 05 ngày.', '0297393999', 'phuquoc@horizon.vn', '15:00:00', '12:00:00', 4200000.00, 'https://images.unsplash.com/photo-1582610116397-edb318620f90?w=1600&q=80'),
  (7, 'Horizon Hoi An Riverside', 'Heritage Hotel', 4, 'Hội An', '27 Bạch Đằng, Minh An', 'Việt Nam', 'Khách sạn ven sông mang tinh thần phố cổ, phù hợp cho cặp đôi và gia đình thích nghỉ dưỡng nhẹ nhàng.', 'Nhận phòng từ 14:00, trả phòng trước 12:00. Hỗ trợ xe đạp miễn phí.', '0235399222', 'hoian@horizon.vn', '14:00:00', '12:00:00', 1950000.00, 'https://images.unsplash.com/photo-1610641818989-c2051b5e2cfd?w=1600&q=80');

INSERT INTO hotel_amenities (hotel_id, amenity_id)
VALUES
  (1, 1), (1, 2), (1, 3), (1, 6), (1, 7),
  (2, 1), (2, 6), (2, 7),
  (3, 1), (3, 6), (3, 7),
  (4, 1), (4, 2), (4, 3), (4, 7),
  (5, 1), (5, 3),
  (6, 1), (6, 2), (6, 3), (6, 6), (6, 10),
  (7, 1), (7, 6), (7, 10);

INSERT INTO rooms (id, hotel_id, name, type, quantity, capacity_adults, capacity_children, size_sqm, view_type, bed_type, price_per_night, status, main_image_url)
VALUES
  (1, 1, 'Deluxe Ocean View', 'DELUXE', 10, 2, 1, 38.00, 'View biển', '1 King', 2650000.00, 'ACTIVE', 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=1600&q=80'),
  (2, 1, 'Family Beach Suite', 'SUITE', 4, 4, 2, 68.00, 'View biển toàn cảnh', '2 Queen', 4650000.00, 'ACTIVE', 'https://images.unsplash.com/photo-1582719478250-c89afe4dc84b?w=1600&q=80'),
  (3, 2, 'Executive City View', 'DOUBLE', 9, 2, 1, 30.00, 'View thành phố', '1 Queen', 1850000.00, 'ACTIVE', 'https://images.unsplash.com/photo-1566665797739-1674de7a421a?w=1600&q=80'),
  (4, 2, 'Old Quarter Suite', 'SUITE', 3, 3, 1, 48.00, 'View phố cổ', '1 King', 2850000.00, 'ACTIVE', 'https://images.unsplash.com/photo-1590490359683-658d3d23f972?w=1600&q=80'),
  (5, 3, 'Premier Skyline Room', 'DOUBLE', 8, 2, 1, 32.00, 'View skyline', '1 Queen', 2100000.00, 'ACTIVE', 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=1600&q=80'),
  (6, 3, 'Urban Family Studio', 'FAMILY', 4, 4, 2, 56.00, 'View sông và thành phố', '2 Double', 3350000.00, 'ACTIVE', 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=1600&q=80'),
  (7, 4, 'Coral Sea View', 'DELUXE', 8, 2, 1, 40.00, 'View biển', '1 King', 2950000.00, 'ACTIVE', 'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=1600&q=80'),
  (8, 4, 'Bayfront Signature Suite', 'SUITE', 3, 4, 2, 82.00, 'View vịnh', '2 King', 5200000.00, 'ACTIVE', 'https://images.unsplash.com/photo-1595576508898-0ad5c879a061?w=1600&q=80'),
  (9, 5, 'Pine Garden Room', 'DELUXE', 6, 2, 1, 28.00, 'View vườn thông', '1 Queen', 1750000.00, 'ACTIVE', 'https://images.unsplash.com/photo-1512918728675-ed5a9ecdebfd?w=1600&q=80'),
  (10, 5, 'Valley Balcony Suite', 'SUITE', 4, 3, 1, 45.00, 'View thung lũng', '1 King', 2550000.00, 'ACTIVE', 'https://images.unsplash.com/photo-1505692794401-9818ab48f3b1?w=1600&q=80'),
  (11, 6, 'Sunset Villa', 'VILLA', 5, 2, 1, 70.00, 'View hoàng hôn', '1 King', 4200000.00, 'ACTIVE', 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=1600&q=80'),
  (12, 6, 'Private Pool Family Villa', 'VILLA', 3, 4, 2, 110.00, 'View vườn và hồ bơi riêng', '2 King', 6900000.00, 'ACTIVE', 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=1600&q=80'),
  (13, 7, 'Riverside Balcony Room', 'DELUXE', 7, 2, 1, 34.00, 'View sông', '1 Queen', 1950000.00, 'ACTIVE', 'https://images.unsplash.com/photo-1496417263034-38ec4f0b665a?w=1600&q=80'),
  (14, 7, 'Lantern Family Suite', 'SUITE', 3, 4, 2, 58.00, 'View phố cổ', '2 Double', 3100000.00, 'ACTIVE', 'https://images.unsplash.com/photo-1574643156929-51fa098b0394?w=1600&q=80');

INSERT INTO room_amenities (room_id, amenity_id)
VALUES
  (1, 4), (1, 5), (1, 8),
  (2, 4), (2, 5), (2, 8), (2, 9),
  (3, 4), (3, 8),
  (4, 4), (4, 8), (4, 9),
  (5, 4), (5, 8),
  (6, 4), (6, 8),
  (7, 4), (7, 5), (7, 8),
  (8, 4), (8, 5), (8, 8), (8, 9),
  (9, 4), (9, 8),
  (10, 4), (10, 8), (10, 9),
  (11, 4), (11, 5), (11, 8),
  (12, 4), (12, 8), (12, 9),
  (13, 4), (13, 8),
  (14, 4), (14, 8), (14, 9);

INSERT INTO services (id, hotel_id, service_name, description, price, unit)
VALUES
  (1, 1, 'Đưa đón sân bay', 'Xe riêng đưa đón khứ hồi sân bay Đà Nẵng.', 450000.00, 'Theo chuyến'),
  (2, 4, 'Lặn biển ngắm san hô', 'Tour trong ngày dành cho 2 khách.', 1200000.00, 'Theo gói'),
  (3, 5, 'Trà chiều sân vườn', 'Set trà và bánh cho 2 người.', 350000.00, 'Theo lần'),
  (4, 6, 'Bữa tối bên biển', 'Set menu riêng tư cho 2 người.', 1650000.00, 'Theo bữa');

INSERT INTO coupons (id, code, discount_type, discount_value, min_order_value, max_discount, start_date, end_date, usage_limit, used_count, is_active)
VALUES
  (1, 'SUMMER2026', 'PERCENTAGE', 10.00, 2000000.00, 700000.00, '2026-01-01 00:00:00', '2026-12-31 23:59:59', 150, 0, TRUE),
  (2, 'WELCOME500', 'FIXED', 500000.00, 3000000.00, NULL, '2026-01-01 00:00:00', '2026-12-31 23:59:59', 80, 0, TRUE);

INSERT INTO bookings (id, user_id, coupon_id, booking_reference, guest_name, guest_phone, guest_email, sub_total, discount_amount, taxes, service_fees, total_price, status, special_requests)
VALUES
  (1, 2, 1, 'BKG-2026001', 'Lan Nguyễn', '0900000002', 'lan.nguyen@horizon.vn', 5300000.00, 530000.00, 477000.00, 0.00, 5247000.00, 'CONFIRMED', 'Nhận phòng sớm nếu có thể'),
  (2, 3, NULL, 'BKG-2026002', 'Minh Trần', '0900000003', 'minh.tran@horizon.vn', 3900000.00, 0.00, 390000.00, 0.00, 4290000.00, 'PENDING', 'Ưu tiên phòng tầng cao');

INSERT INTO booking_details (id, booking_id, room_id, check_in, check_out, adults, children, price_at_booking)
VALUES
  (1, 1, 1, '2026-05-12', '2026-05-14', 2, 0, 2650000.00),
  (2, 2, 13, '2026-06-02', '2026-06-04', 2, 1, 1950000.00);

INSERT INTO payments (id, booking_id, transaction_no, bank_code, gateway, amount, payment_status, payment_time, order_info)
VALUES
  (1, 1, 'VNPAY-0001', 'NCB', 'VNPAY', 5247000.00, 'SUCCESS', '2026-04-18 10:30:00', 'Thanh toán booking BKG-2026001');

INSERT INTO reviews (id, user_id, hotel_id, rating, comment, admin_reply, created_at)
VALUES
  (1, 2, 1, 5, 'Phòng đẹp, gần biển và dịch vụ rất ổn định.', 'Cảm ơn bạn đã tin tưởng lựa chọn Horizon Danang Beach Resort.', '2026-04-10 09:00:00'),
  (2, 3, 7, 4, 'Khách sạn yên tĩnh, vị trí đẹp để đi bộ quanh phố cổ.', 'Cảm ơn bạn, hẹn gặp lại tại Hội An.', '2026-04-12 14:15:00');

INSERT INTO wishlists (id, user_id, hotel_id, created_at)
VALUES
  (1, 2, 6, '2026-04-12 08:00:00'),
  (2, 3, 4, '2026-04-13 11:20:00');

INSERT INTO notifications (id, user_id, title, message, type, is_read, created_at)
VALUES
  (1, 2, 'Đặt phòng thành công', 'Booking BKG-2026001 của bạn đã được xác nhận.', 'BOOKING', FALSE, '2026-04-18 10:31:00'),
  (2, 3, 'Ưu đãi mùa hè', 'Mã SUMMER2026 đang áp dụng cho các khách sạn biển.', 'PROMOTION', FALSE, '2026-04-18 11:00:00');
