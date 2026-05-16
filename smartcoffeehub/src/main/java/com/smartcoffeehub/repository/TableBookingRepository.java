package com.smartcoffeehub.repository;

import com.smartcoffeehub.entity.RestaurantTable;
import com.smartcoffeehub.entity.TableBooking;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface TableBookingRepository extends JpaRepository<TableBooking, Long> {

    /**
     * FIX: Correct overlap detection query.
     *
     * Original query used findByTableAndBookingDatetimeBetween which ONLY checked
     * if the new booking's START fell between start and end — this misses overlaps
     * where an existing booking starts before the new one but ends during it.
     *
     * Correct overlap condition:
     *   existingStart < newEnd  AND  (existingStart + existingDuration) > newStart
     *
     * We compute existingEnd using TIMESTAMPADD on durationHours.
     * We also exclude CANCELLED bookings from the check.
     */
    @Query("SELECT b FROM TableBooking b WHERE b.table = :table " +
           "AND b.status <> com.smartcoffeehub.entity.TableBooking.BookingStatus.CANCELLED " +
           "AND b.bookingDatetime < :newEnd " +
           "AND FUNCTION('TIMESTAMPADD', HOUR, b.durationHours, b.bookingDatetime) > :newStart")
    List<TableBooking> findOverlappingBookings(
            @Param("table") RestaurantTable table,
            @Param("newStart") LocalDateTime newStart,
            @Param("newEnd") LocalDateTime newEnd
    );

    /**
     * Same overlap query but excludes a specific booking ID — used when updating
     * an existing booking so it doesn't conflict with itself.
     */
    @Query("SELECT b FROM TableBooking b WHERE b.table = :table " +
           "AND b.id <> :excludeId " +
           "AND b.status <> com.smartcoffeehub.entity.TableBooking.BookingStatus.CANCELLED " +
           "AND b.bookingDatetime < :newEnd " +
           "AND FUNCTION('TIMESTAMPADD', HOUR, b.durationHours, b.bookingDatetime) > :newStart")
    List<TableBooking> findOverlappingBookingsExcluding(
            @Param("table") RestaurantTable table,
            @Param("newStart") LocalDateTime newStart,
            @Param("newEnd") LocalDateTime newEnd,
            @Param("excludeId") Long excludeId
    );

    List<TableBooking> findByCustomerId(Long customerId);
}