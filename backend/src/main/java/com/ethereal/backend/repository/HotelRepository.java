package com.ethereal.backend.repository;

import com.ethereal.backend.model.Hotel;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface HotelRepository extends JpaRepository<Hotel, Long> {
    List<Hotel> findByCountryIgnoreCaseOrderByCityAscNameAsc(String country);

    List<Hotel> findByCountryIgnoreCaseAndCityIgnoreCaseOrderByStarsDescBasePriceAsc(String country, String city);

    @Query("SELECT DISTINCT h.city FROM Hotel h WHERE LOWER(h.country) = LOWER(:country) AND h.city IS NOT NULL AND h.city <> '' ORDER BY h.city ASC")
    List<String> findDistinctCitiesByCountry(String country);
}

