package com.ethereal.backend.service;

import com.ethereal.backend.model.Coupon;
import com.ethereal.backend.repository.CouponRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

@Service
public class CouponService {

    @Autowired
    private CouponRepository couponRepository;
    
    // In a real scenario, you'd probably write a custom JPQL in the repo for code efficiency
    public Coupon validateCoupon(String code, Double orderTotal) {
        Coupon coupon = couponRepository.findAll().stream()
                .filter(c -> c.getCode().equalsIgnoreCase(code))
                .findFirst()
                .orElse(null);

        if (coupon == null || !coupon.getIsActive()) return null;
        
        LocalDateTime now = LocalDateTime.now();
        if (coupon.getStartDate() != null && now.isBefore(coupon.getStartDate())) return null;
        if (coupon.getEndDate() != null && now.isAfter(coupon.getEndDate())) return null;

        if (coupon.getMinOrderValue() != null && orderTotal < coupon.getMinOrderValue()) return null;
        
        if (coupon.getUsageLimit() != null && coupon.getUsedCount() >= coupon.getUsageLimit()) return null;

        return coupon;
    }
}
