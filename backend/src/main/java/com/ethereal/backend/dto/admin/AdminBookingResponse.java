package com.ethereal.backend.dto.admin;

import java.time.LocalDate;

public record AdminBookingResponse(
        Long id,
        String bookingReference,
        String guestName,
        String guestPhone,
        String guestEmail,
        Long roomId,
        String roomName,
        String hotelName,
        LocalDate checkIn,
        LocalDate checkOut,
        int adults,
        int children,
        Double totalPrice,
        String status
) {
}
