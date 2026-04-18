# Thiết Kế Database HotelRoman

Tài liệu này mô tả thiết kế cơ sở dữ liệu dựa trên các entity trong `backend/src/main/java/com/ethereal/backend/model`.

## Mục tiêu

- Bám sát các model JPA hiện có.
- Chuẩn hóa khóa chính, khóa ngoại và bảng trung gian.
- Phục vụ các luồng: xác thực người dùng, quản lý khách sạn, phòng, đặt phòng, thanh toán, tiện ích, dịch vụ, đánh giá, wishlist và thông báo.

## Công nghệ đề xuất

- Hệ quản trị: MySQL 8.x
- Charset: `utf8mb4`
- Collation: `utf8mb4_unicode_ci`
- Engine: `InnoDB`

## Danh sách bảng

### 1. `users`

Lưu tài khoản người dùng, quản trị viên và lễ tân.

Các cột chính:
- `id` bigint PK
- `username` varchar(100) unique, not null
- `password` varchar(255), not null
- `email` varchar(150) unique, not null
- `phone_number` varchar(20)
- `first_name` varchar(100)
- `last_name` varchar(100)
- `address` varchar(255)
- `avatar_url` varchar(255)
- `role` varchar(50), not null
- `is_email_verified` boolean
- `is_active` boolean
- `created_at` datetime
- `updated_at` datetime

### 2. `amenities`

Tiện ích dùng chung cho khách sạn hoặc phòng.

Các cột chính:
- `id` bigint PK
- `name` varchar(150), not null
- `icon` varchar(100)
- `type` varchar(20)

### 3. `hotels`

Thông tin khách sạn.

Các cột chính:
- `id` bigint PK
- `name` varchar(200), not null
- `category` varchar(100)
- `stars` int
- `city` varchar(100)
- `address` varchar(255)
- `country` varchar(100)
- `latitude` decimal(10, 7)
- `longitude` decimal(10, 7)
- `description` text
- `policies` text
- `contact_phone` varchar(20)
- `contact_email` varchar(150)
- `check_in_time` time
- `check_out_time` time
- `base_price` decimal(15, 2)
- `main_image_url` varchar(255)
- `created_at` datetime

### 4. `hotel_amenities`

Bảng trung gian many-to-many giữa `hotels` và `amenities`.

Khóa:
- PK kép: (`hotel_id`, `amenity_id`)
- FK `hotel_id` -> `hotels.id`
- FK `amenity_id` -> `amenities.id`

### 5. `hotel_images`

Danh sách ảnh khách sạn.

Các cột chính:
- `id` bigint PK
- `hotel_id` bigint FK, not null
- `image_url` varchar(255), not null
- `is_primary` boolean

### 6. `rooms`

Thông tin loại phòng trong khách sạn.

Các cột chính:
- `id` bigint PK
- `hotel_id` bigint FK, not null
- `name` varchar(200), not null
- `type` varchar(50)
- `quantity` int
- `capacity_adults` int
- `capacity_children` int
- `size_sqm` decimal(10, 2)
- `view_type` varchar(100)
- `bed_type` varchar(100)
- `price_per_night` decimal(15, 2), not null
- `status` varchar(50)
- `main_image_url` varchar(255)

### 7. `room_amenities`

Bảng trung gian many-to-many giữa `rooms` và `amenities`.

Khóa:
- PK kép: (`room_id`, `amenity_id`)
- FK `room_id` -> `rooms.id`
- FK `amenity_id` -> `amenities.id`

### 8. `room_images`

Danh sách ảnh phòng.

Các cột chính:
- `id` bigint PK
- `room_id` bigint FK, not null
- `image_url` varchar(255), not null
- `is_primary` boolean

### 9. `room_availability`

Quản lý tồn phòng và giá động theo ngày.

Các cột chính:
- `id` bigint PK
- `room_id` bigint FK, not null
- `specific_date` date, not null
- `available_count` int
- `specific_price` decimal(15, 2)

Ràng buộc đề xuất:
- unique (`room_id`, `specific_date`)

### 10. `coupons`

Quản lý mã giảm giá.

Các cột chính:
- `id` bigint PK
- `code` varchar(100), unique, not null
- `discount_type` varchar(20), not null
- `discount_value` decimal(15, 2), not null
- `min_order_value` decimal(15, 2)
- `max_discount` decimal(15, 2)
- `start_date` datetime
- `end_date` datetime
- `usage_limit` int
- `used_count` int
- `is_active` boolean

### 11. `bookings`

Thông tin đơn đặt phòng.

Các cột chính:
- `id` bigint PK
- `user_id` bigint FK, nullable
- `coupon_id` bigint FK, nullable
- `booking_reference` varchar(100), unique, not null
- `guest_name` varchar(150)
- `guest_phone` varchar(20)
- `guest_email` varchar(150)
- `sub_total` decimal(15, 2)
- `discount_amount` decimal(15, 2)
- `taxes` decimal(15, 2)
- `service_fees` decimal(15, 2)
- `total_price` decimal(15, 2), not null
- `status` varchar(50)
- `special_requests` text
- `created_at` datetime

### 12. `booking_details`

Chi tiết từng phòng trong đơn đặt.

Các cột chính:
- `id` bigint PK
- `booking_id` bigint FK, not null
- `room_id` bigint FK, not null
- `check_in` date, not null
- `check_out` date, not null
- `adults` int
- `children` int
- `price_at_booking` decimal(15, 2)

### 13. `services`

Dịch vụ cộng thêm tại khách sạn.

Các cột chính:
- `id` bigint PK
- `hotel_id` bigint FK, not null
- `service_name` varchar(150), not null
- `description` text
- `price` decimal(15, 2), not null
- `unit` varchar(50)

### 14. `booking_services`

Liên kết dịch vụ với booking.

Các cột chính:
- `id` bigint PK
- `booking_id` bigint FK, not null
- `service_id` bigint FK, not null
- `quantity` int
- `price_at_booking` decimal(15, 2)
- `service_date` datetime

### 15. `payments`

Lưu giao dịch thanh toán.

Các cột chính:
- `id` bigint PK
- `booking_id` bigint FK, not null
- `transaction_no` varchar(100), not null
- `bank_code` varchar(50)
- `gateway` varchar(50)
- `amount` decimal(15, 2)
- `payment_status` varchar(50)
- `payment_time` datetime
- `order_info` varchar(255)

### 16. `reviews`

Đánh giá khách sạn từ người dùng.

Các cột chính:
- `id` bigint PK
- `user_id` bigint FK, not null
- `hotel_id` bigint FK, not null
- `rating` int, not null
- `comment` text
- `admin_reply` text
- `created_at` datetime

### 17. `wishlists`

Danh sách yêu thích khách sạn.

Các cột chính:
- `id` bigint PK
- `user_id` bigint FK, not null
- `hotel_id` bigint FK, not null
- `created_at` datetime

Ràng buộc đề xuất:
- unique (`user_id`, `hotel_id`)

### 18. `notifications`

Thông báo gửi đến người dùng.

Các cột chính:
- `id` bigint PK
- `user_id` bigint FK, not null
- `title` varchar(150), not null
- `message` varchar(255), not null
- `type` varchar(50)
- `is_read` boolean
- `created_at` datetime

## Quan hệ chính

- Một `user` có thể có nhiều `bookings`
- Một `user` có thể có nhiều `reviews`
- Một `user` có thể có nhiều `wishlists`
- Một `user` có thể có nhiều `notifications`
- Một `hotel` có nhiều `rooms`
- Một `hotel` có nhiều `hotel_images`
- Một `hotel` có nhiều `services`
- Một `hotel` có nhiều `reviews`
- Một `hotel` có thể có nhiều `amenities` qua `hotel_amenities`
- Một `room` có nhiều `room_images`
- Một `room` có nhiều `room_availability`
- Một `room` có thể có nhiều `amenities` qua `room_amenities`
- Một `booking` có nhiều `booking_details`
- Một `booking` có nhiều `booking_services`
- Một `booking` có thể có nhiều `payments`

## Chỉ mục đề xuất

- `users(username)`
- `users(email)`
- `hotels(city, stars)`
- `rooms(hotel_id, status)`
- `bookings(booking_reference)`
- `bookings(user_id, status)`
- `booking_details(room_id, check_in, check_out)`
- `payments(booking_id, payment_status)`
- `reviews(hotel_id, created_at)`
- `notifications(user_id, is_read, created_at)`

## Sơ đồ quan hệ tóm tắt

```mermaid
erDiagram
    USERS ||--o{ BOOKINGS : places
    USERS ||--o{ REVIEWS : writes
    USERS ||--o{ WISHLISTS : saves
    USERS ||--o{ NOTIFICATIONS : receives

    HOTELS ||--o{ ROOMS : contains
    HOTELS ||--o{ HOTEL_IMAGES : has
    HOTELS ||--o{ SERVICES : provides
    HOTELS ||--o{ REVIEWS : receives
    HOTELS ||--o{ WISHLISTS : appears_in

    HOTELS ||--o{ HOTEL_AMENITIES : maps
    AMENITIES ||--o{ HOTEL_AMENITIES : maps

    ROOMS ||--o{ ROOM_IMAGES : has
    ROOMS ||--o{ ROOM_AVAILABILITY : tracks
    ROOMS ||--o{ BOOKING_DETAILS : reserved_in
    ROOMS ||--o{ ROOM_AMENITIES : maps
    AMENITIES ||--o{ ROOM_AMENITIES : maps

    BOOKINGS ||--o{ BOOKING_DETAILS : contains
    BOOKINGS ||--o{ BOOKING_SERVICES : includes
    BOOKINGS ||--o{ PAYMENTS : paid_by
    COUPONS ||--o{ BOOKINGS : applied_to

    SERVICES ||--o{ BOOKING_SERVICES : selected_in
```

## Ghi chú triển khai

- Entity hiện dùng `Double` ở nhiều cột tiền tệ; khi tối ưu thực tế nên chuyển sang `BigDecimal`.
- Nên bổ sung `updated_at` cho `hotels`, `rooms`, `bookings` nếu cần audit.
- Nên dùng bảng `payments` như lịch sử giao dịch, không chỉ 1 bản ghi duy nhất cho mỗi booking.
- Nếu cần đa ảnh chuẩn hơn cho giao diện chi tiết, nên dùng `hotel_images` và `room_images` thay vì chỉ `main_image_url`.
