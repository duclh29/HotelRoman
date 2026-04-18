package com.ethereal.backend.model;

import jakarta.persistence.*;
import lombok.Data;

@Data
@Entity
@Table(name = "amenities")
public class Amenity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name; // e.g., "Free WiFi", "Pool", "Bathtub"

    private String icon;

    private String type; // "HOTEL" or "ROOM"
}
