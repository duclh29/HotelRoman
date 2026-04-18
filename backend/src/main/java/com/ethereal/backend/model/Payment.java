package com.ethereal.backend.model;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "payments")
public class Payment {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "booking_id", nullable = false)
    private Booking booking;
    
    @Column(name = "transaction_no", nullable = false)
    private String transactionNo; // From VNPay or Stripe
    
    @Column(name = "bank_code")
    private String bankCode;
    
    private String gateway; // "VNPAY", "PAYPAL", "CASH"
    
    private Double amount;
    
    @Column(name = "payment_status")
    private String paymentStatus; // PENDING, SUCCESS, FAILED, REFUNDED
    
    @Column(name = "payment_time")
    private LocalDateTime paymentTime = LocalDateTime.now();
    
    @Column(name = "order_info")
    private String orderInfo;
}
