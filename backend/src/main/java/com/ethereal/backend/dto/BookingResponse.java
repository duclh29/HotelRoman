package com.ethereal.backend.dto;

public record BookingResponse(
        Long id,
        String bookingReference,
        String status,
        Double totalPrice,
        String guestName,
        String guestEmail
) {
}
