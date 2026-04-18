package com.ethereal.backend.config;

import com.ethereal.backend.model.*;
import com.ethereal.backend.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;

@Component
public class DatabaseSeeder implements CommandLineRunner {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private HotelRepository hotelRepository;

    @Autowired
    private RoomRepository roomRepository;

    @Autowired
    private CouponRepository couponRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        migrateLegacyUserPasswords();
        if (userRepository.count() == 0) {
            seedUsers();
        }
        roomRepository.deleteAll();
        hotelRepository.deleteAll();
        seedHotelsAndRooms();
        if (couponRepository.count() == 0) {
            seedCoupons();
        }
    }

    private void migrateLegacyUserPasswords() {
        userRepository.findAll().forEach(user -> {
            String password = user.getPassword();
            if (password != null && !password.startsWith("$2a$") && !password.startsWith("$2b$") && !password.startsWith("$2y$")) {
                user.setPassword(passwordEncoder.encode(password));
                userRepository.save(user);
            }
        });
    }

    private void seedUsers() {
        User admin = new User();
        admin.setUsername("admin");
        admin.setPassword(passwordEncoder.encode("admin123"));
        admin.setEmail("admin@ethereal.com");
        admin.setRole("ROLE_ADMIN");
        admin.setFirstName("Admin");
        admin.setLastName("Concierge");
        userRepository.save(admin);

        User testUser = new User();
        testUser.setUsername("user1");
        testUser.setPassword(passwordEncoder.encode("user123"));
        testUser.setEmail("user1@ethereal.com");
        testUser.setRole("ROLE_USER");
        testUser.setFirstName("John");
        testUser.setLastName("Doe");
        userRepository.save(testUser);
    }

    private void seedHotelsAndRooms() {
        // Hotel 1: Danang
        Hotel hotel1 = new Hotel();
        hotel1.setName("Ethereal Danang Resort");
        hotel1.setCategory("Resort");
        hotel1.setStars(5);
        hotel1.setCity("Đà Nẵng");
        hotel1.setAddress("123 Trường Sa, Ngũ Hành Sơn, Đà Nẵng");
        hotel1.setCountry("Việt Nam");
        hotel1.setDescription("Phụ thuộc vào vẻ đẹp thiên nhiên tuyệt mỹ của Đà Nẵng, Ethereal resort mang đến trải nghiệm độc bản.");
        hotel1.setBasePrice(2500000.0);
        hotel1.setCheckInTime(LocalTime.of(14, 0));
        hotel1.setCheckOutTime(LocalTime.of(12, 0));
        hotel1.setMainImageUrl("https://picsum.photos/seed/h1/1200/800");
        hotel1 = hotelRepository.save(hotel1);

        Room room1 = createRoom(hotel1, "Deluxe Ocean View", "DELUXE", 10, 2, 1, 40.0, "Ocean View", "King", 2500000.0, "https://picsum.photos/seed/h1r1/1200/800");
        Room room2 = createRoom(hotel1, "Presidential Suite", "SUITE", 2, 4, 2, 120.0, "Ocean Full View", "2 King", 15000000.0, "https://picsum.photos/seed/h1r2/1200/800");
        createRoom(hotel1, "Classic Garden Room", "CLASSIC", 15, 2, 0, 35.0, "Garden View", "Queen", 1800000.0, "https://picsum.photos/seed/h1r3/1200/800");
        createRoom(hotel1, "Family Ocean Suite", "FAMILY", 5, 4, 3, 85.0, "Ocean View", "2 King", 6500000.0, "https://picsum.photos/seed/h1r4/1200/800");

        // Hotel 2: Hanoi
        Hotel hotel2 = new Hotel();
        hotel2.setName("Horizon Hanoi Hotel");
        hotel2.setCategory("Hotel");
        hotel2.setStars(4);
        hotel2.setCity("Hà Nội");
        hotel2.setAddress("45 Lý Thường Kiệt, Hoàn Kiếm, Hà Nội");
        hotel2.setCountry("Việt Nam");
        hotel2.setDescription("Khách sạn sang trọng nằm ngay trung tâm thủ đô Hà Nội, cách Hồ Gươm chỉ vài bước chân.");
        hotel2.setBasePrice(1800000.0);
        hotel2.setCheckInTime(LocalTime.of(14, 0));
        hotel2.setCheckOutTime(LocalTime.of(12, 0));
        hotel2.setMainImageUrl("https://picsum.photos/seed/h2/1200/800");
        hotel2 = hotelRepository.save(hotel2);

        Room room3 = createRoom(hotel2, "Superior City View", "SUPERIOR", 15, 2, 0, 32.0, "City View", "Queen", 1800000.0, "https://picsum.photos/seed/h2r1/1200/800");
        Room room4 = createRoom(hotel2, "Executive Suite", "SUITE", 5, 2, 2, 60.0, "City View", "King", 4500000.0, "https://picsum.photos/seed/h2r2/1200/800");
        createRoom(hotel2, "Standard Internal Room", "STANDARD", 20, 2, 0, 25.0, "No View", "Full", 1200000.0, "https://picsum.photos/seed/h2r3/1200/800");
        createRoom(hotel2, "Connecting City Rooms", "CONNECTING", 4, 4, 2, 64.0, "City View", "1 King & 1 Queen", 3500000.0, "https://picsum.photos/seed/h2r4/1200/800");

        // Hotel 3: Ho Chi Minh
        Hotel hotel3 = new Hotel();
        hotel3.setName("Saigon Pearl Luxury");
        hotel3.setCategory("Hotel");
        hotel3.setStars(5);
        hotel3.setCity("Hồ Chí Minh");
        hotel3.setAddress("12 Điện Biên Phủ, Quận 1, Hồ Chí Minh");
        hotel3.setCountry("Việt Nam");
        hotel3.setDescription("Tận hưởng cuộc sống phồn hoa đô hội bậc nhất Sài Gòn tại Saigon Pearl Luxury.");
        hotel3.setBasePrice(3200000.0);
        hotel3.setCheckInTime(LocalTime.of(14, 0));
        hotel3.setCheckOutTime(LocalTime.of(12, 0));
        hotel3.setMainImageUrl("https://picsum.photos/seed/h3/1200/800");
        hotel3 = hotelRepository.save(hotel3);

        Room room5 = createRoom(hotel3, "Signature Premium", "PREMIUM", 20, 2, 1, 45.0, "City View", "King", 3200000.0, "https://picsum.photos/seed/h3r1/1200/800");
        Room room6 = createRoom(hotel3, "Family Connecting Room", "FAMILY", 3, 4, 3, 90.0, "City View", "1 King & 2 Twin", 7500000.0, "https://picsum.photos/seed/h3r2/1200/800");
        createRoom(hotel3, "Business Studio", "STUDIO", 10, 1, 0, 38.0, "City View", "Queen", 2800000.0, "https://picsum.photos/seed/h3r3/1200/800");
        createRoom(hotel3, "Penthouse Suite", "PENTHOUSE", 1, 6, 2, 200.0, "Panoramic View", "3 King", 25000000.0, "https://picsum.photos/seed/h3r4/1200/800");

        // Hotel 4: Phu Quoc
        Hotel hotel4 = new Hotel();
        hotel4.setName("Vinpearl Discovery Phú Quốc");
        hotel4.setCategory("Resort");
        hotel4.setStars(5);
        hotel4.setCity("Phú Quốc");
        hotel4.setAddress("Bãi Dài, Gành Dầu, Phú Quốc, Kiên Giang");
        hotel4.setCountry("Việt Nam");
        hotel4.setDescription("Khu nghỉ dưỡng lý tưởng cho gia đình với công viên giải trí và bãi biển riêng tư tuyệt đẹp.");
        hotel4.setBasePrice(4500000.0);
        hotel4.setCheckInTime(LocalTime.of(15, 0));
        hotel4.setCheckOutTime(LocalTime.of(12, 0));
        hotel4.setMainImageUrl("https://picsum.photos/seed/h4/1200/800");
        hotel4 = hotelRepository.save(hotel4);

        createRoom(hotel4, "Ocean View Villa", "VILLA", 5, 4, 2, 150.0, "Ocean View", "2 King", 8500000.0, "https://picsum.photos/seed/h4r1/1200/800");
        createRoom(hotel4, "Standard Garden Room", "STANDARD", 30, 2, 1, 35.0, "Garden View", "Queen", 4500000.0, "https://picsum.photos/seed/h4r2/1200/800");
        createRoom(hotel4, "Oceanfront Bungalow", "BUNGALOW", 8, 2, 0, 45.0, "Beach View", "King", 6500000.0, "https://picsum.photos/seed/h4r3/1200/800");

        // Hotel 5: Da Lat
        Hotel hotel5 = new Hotel();
        hotel5.setName("Ana Mandara Villas Dalat");
        hotel5.setCategory("Resort");
        hotel5.setStars(5);
        hotel5.setCity("Đà Lạt");
        hotel5.setAddress("Lê Lai, Phường 5, TP. Đà Lạt, Lâm Đồng");
        hotel5.setCountry("Việt Nam");
        hotel5.setDescription("Khám phá vẻ đẹp cổ kính trong những biệt thự kiến trúc Pháp nằm giữa rừng thông ngút ngàn.");
        hotel5.setBasePrice(2800000.0);
        hotel5.setCheckInTime(LocalTime.of(14, 0));
        hotel5.setCheckOutTime(LocalTime.of(12, 0));
        hotel5.setMainImageUrl("https://picsum.photos/seed/h5/1200/800");
        hotel5 = hotelRepository.save(hotel5);

        createRoom(hotel5, "Villa Room", "VILLA", 12, 2, 0, 28.0, "Pine Forest View", "Queen", 2800000.0, "https://picsum.photos/seed/h5r1/1200/800");
        createRoom(hotel5, "Villa Studio", "STUDIO", 8, 2, 1, 40.0, "Garden View", "King", 4000000.0, "https://picsum.photos/seed/h5r2/1200/800");
        createRoom(hotel5, "Honeymoon Suite", "SUITE", 2, 2, 0, 50.0, "Valley View", "King", 5500000.0, "https://picsum.photos/seed/h5r3/1200/800");
    }

    private Room createRoom(Hotel hotel, String name, String type, int qty, int adults, int children, double sqm, String view, String bed, double price, String img) {
        Room room = new Room();
        room.setHotel(hotel);
        room.setName(name);
        room.setType(type);
        room.setQuantity(qty);
        room.setCapacityAdults(adults);
        room.setCapacityChildren(children);
        room.setSizeSqm(sqm);
        room.setViewType(view);
        room.setBedType(bed);
        room.setPricePerNight(price);
        room.setStatus("ACTIVE");
        room.setMainImageUrl(img);
        return roomRepository.save(room);
    }

    private void seedCoupons() {
        Coupon c1 = new Coupon();
        c1.setCode("SUMMER2026");
        c1.setDiscountType("PERCENTAGE");
        c1.setDiscountValue(10.0);
        c1.setMinOrderValue(2000000.0);
        c1.setMaxDiscount(500000.0);
        c1.setStartDate(LocalDateTime.now().minusDays(1));
        c1.setEndDate(LocalDateTime.now().plusMonths(3));
        c1.setUsageLimit(100);
        c1.setIsActive(true);
        couponRepository.save(c1);

        Coupon c2 = new Coupon();
        c2.setCode("WELCOME500");
        c2.setDiscountType("FIXED");
        c2.setDiscountValue(500000.0);
        c2.setMinOrderValue(3000000.0);
        c2.setStartDate(LocalDateTime.now().minusDays(1));
        c2.setEndDate(LocalDateTime.now().plusMonths(3));
        c2.setUsageLimit(50);
        c2.setIsActive(true);
        couponRepository.save(c2);
    }
}
