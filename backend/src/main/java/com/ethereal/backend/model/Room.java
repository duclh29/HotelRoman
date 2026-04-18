package com.ethereal.backend.model;

import jakarta.persistence.*;
import lombok.Data;
import java.util.List;

@Data
@Entity
@Table(name = "rooms")
public class Room {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "hotel_id", nullable = false)
    private Hotel hotel;

    @Column(nullable = false)
    private String name;
    
    private String type; // SINGLE, DOUBLE, SUITE
    
    private int quantity; // Total number of such rooms available in the hotel
    
    private int capacityAdults;
    private int capacityChildren;
    private double sizeSqm;
    
    private String viewType; // Sea, City, Pool
    private String bedType; // King, Twin, Queen
    
    @Column(nullable = false)
    private Double pricePerNight; // Base price
    
    private String status; // ACTIVE, MAINTENANCE
    
    @Column(name = "main_image_url")
    private String mainImageUrl;

    @ManyToMany
    @JoinTable(
        name = "room_amenities",
        joinColumns = @JoinColumn(name = "room_id"),
        inverseJoinColumns = @JoinColumn(name = "amenity_id")
    )
    private List<Amenity> amenities;
}
