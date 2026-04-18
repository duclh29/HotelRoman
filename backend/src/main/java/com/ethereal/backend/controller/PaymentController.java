package com.ethereal.backend.controller;

import com.ethereal.backend.config.VNPayConfig;
import com.ethereal.backend.model.Booking;
import com.ethereal.backend.model.Payment;
import com.ethereal.backend.repository.BookingRepository;
import com.ethereal.backend.repository.PaymentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.text.SimpleDateFormat;
import java.util.*;

@RestController
@RequestMapping("/api/payment")
@CrossOrigin(origins = "http://localhost:5173")
public class PaymentController {

    @Autowired
    private VNPayConfig vnPayConfig;

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private PaymentRepository paymentRepository;

    @PostMapping("/create_payment")
    public ResponseEntity<?> createPayment(@RequestParam("amount") long amount, 
                                           @RequestParam("bookingId") String bookingId) {
        
        long amountVND = amount * 100; // VNPay amount is multiplied by 100
        String vnp_TxnRef = bookingId;
        String vnp_TmnCode = vnPayConfig.getVnpTmnCode();
        
        Map<String, String> vnp_Params = new HashMap<>();
        vnp_Params.put("vnp_Version", "2.1.0");
        vnp_Params.put("vnp_Command", "pay");
        vnp_Params.put("vnp_TmnCode", vnp_TmnCode);
        vnp_Params.put("vnp_Amount", String.valueOf(amountVND));
        vnp_Params.put("vnp_CurrCode", "VND");
        vnp_Params.put("vnp_BankCode", "NCB"); // Mock NCB bank for sandbox
        vnp_Params.put("vnp_TxnRef", vnp_TxnRef);
        vnp_Params.put("vnp_OrderInfo", "Thanh toan don hang:" + vnp_TxnRef);
        vnp_Params.put("vnp_OrderType", "other");
        vnp_Params.put("vnp_Locale", "vn");
        vnp_Params.put("vnp_ReturnUrl", vnPayConfig.getVnpReturnUrl());
        vnp_Params.put("vnp_IpAddr", "127.0.0.1");

        Calendar cld = Calendar.getInstance(TimeZone.getTimeZone("Etc/GMT+7"));
        SimpleDateFormat formatter = new SimpleDateFormat("yyyyMMddHHmmss");
        String vnp_CreateDate = formatter.format(cld.getTime());
        vnp_Params.put("vnp_CreateDate", vnp_CreateDate);
        
        cld.add(Calendar.MINUTE, 15);
        String vnp_ExpireDate = formatter.format(cld.getTime());
        vnp_Params.put("vnp_ExpireDate", vnp_ExpireDate);
        
        List<String> fieldNames = new ArrayList<>(vnp_Params.keySet());
        Collections.sort(fieldNames);
        StringBuilder hashData = new StringBuilder();
        StringBuilder query = new StringBuilder();
        Iterator<String> itr = fieldNames.iterator();
        while (itr.hasNext()) {
            String fieldName = itr.next();
            String fieldValue = vnp_Params.get(fieldName);
            if ((fieldValue != null) && (fieldValue.length() > 0)) {
                hashData.append(fieldName);
                hashData.append('=');
                hashData.append(URLEncoder.encode(fieldValue, StandardCharsets.US_ASCII));
                
                query.append(URLEncoder.encode(fieldName, StandardCharsets.US_ASCII));
                query.append('=');
                query.append(URLEncoder.encode(fieldValue, StandardCharsets.US_ASCII));
                if (itr.hasNext()) {
                    query.append('&');
                    hashData.append('&');
                }
            }
        }
        String queryUrl = query.toString();
        String vnp_SecureHash = VNPayConfig.hmacSHA512(vnPayConfig.getVnpHashSecret(), hashData.toString());
        queryUrl += "&vnp_SecureHash=" + vnp_SecureHash;
        String paymentUrl = vnPayConfig.getVnpUrl() + "?" + queryUrl;
        
        Map<String, String> result = new HashMap<>();
        result.put("paymentUrl", paymentUrl);
        return ResponseEntity.ok(result);
    }

    @PostMapping("/confirm")
    public ResponseEntity<?> confirmPayment(@RequestParam("bookingReference") String bookingReference,
                                            @RequestParam("responseCode") String responseCode,
                                            @RequestParam(value = "transactionNo", required = false) String transactionNo,
                                            @RequestParam(value = "bankCode", required = false) String bankCode,
                                            @RequestParam(value = "amount", required = false) Long amount) {
        Optional<Booking> bookingOptional = bookingRepository.findByBookingReference(bookingReference);
        if (bookingOptional.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        Booking booking = bookingOptional.get();
        boolean success = "00".equals(responseCode);
        booking.setStatus(success ? "CONFIRMED" : "CANCELLED");
        bookingRepository.save(booking);

        Payment payment = new Payment();
        payment.setBooking(booking);
        payment.setGateway("VNPAY");
        payment.setTransactionNo(transactionNo != null ? transactionNo : bookingReference);
        payment.setBankCode(bankCode);
        payment.setAmount(amount != null ? amount / 100.0 : booking.getTotalPrice());
        payment.setPaymentStatus(success ? "SUCCESS" : "FAILED");
        payment.setOrderInfo("Thanh toan don hang:" + bookingReference);
        paymentRepository.save(payment);

        return ResponseEntity.ok(Map.of(
                "bookingReference", booking.getBookingReference(),
                "status", booking.getStatus(),
                "paymentStatus", payment.getPaymentStatus()
        ));
    }
}
