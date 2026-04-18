package com.ethereal.backend.model;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDate;

@Data
@Entity
@Table(
        name = "room_availability",
        uniqueConstraints = @UniqueConstraint(name = "uk_room_availability", columnNames = {"room_id", "specific_date"})
)
public class RoomAvailability {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "room_id", nullable = false)
    private Room room;

    @Column(name = "specific_date", nullable = false)
    private LocalDate specificDate;

    @Column(name = "available_count")
    private int availableCount; // Number of rooms available on this specific date
    
    @Column(name = "specific_price")
    private Double specificPrice; // Dynamic pricing for this specific date
}
