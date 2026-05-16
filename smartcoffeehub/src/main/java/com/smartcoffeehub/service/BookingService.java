package com.smartcoffeehub.service;

import com.smartcoffeehub.entity.Customer;
import com.smartcoffeehub.entity.RestaurantTable;
import com.smartcoffeehub.entity.TableBooking;
import com.smartcoffeehub.repository.CustomerRepository;
import com.smartcoffeehub.repository.RestaurantTableRepository;
import com.smartcoffeehub.repository.TableBookingRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class BookingService {

    @Autowired
    private TableBookingRepository bookingRepository;

    @Autowired
    private RestaurantTableRepository tableRepository;

    @Autowired
    private CustomerRepository customerRepository;

    @Autowired
    private EmailService emailService;

    /**
     * Book a table with CORRECT overlap check.
     *
     * FIX: The original findByTableAndBookingDatetimeBetween only checked if the new
     * booking's START time fell between start and end — it missed cases where an
     * existing booking overlaps but starts before the new one.
     *
     * Correct logic: two bookings overlap when:
     *   existingStart < newEnd  AND  existingEnd > newStart
     * This is now done via a proper JPQL query in TableBookingRepository.
     */
    @Transactional
    public TableBooking bookTable(Customer customer, Integer tableNumber,
                                  LocalDateTime bookingDatetime,
                                  int durationHours, int partySize) {

        RestaurantTable table = tableRepository.findByTableNumber(tableNumber)
                .orElseThrow(() -> new RuntimeException("Table with number " + tableNumber + " not found"));

        // FIX: use correct overlap query
        LocalDateTime endTime = bookingDatetime.plusHours(durationHours);
        List<TableBooking> overlappingBookings = bookingRepository
                .findOverlappingBookings(table, bookingDatetime, endTime);

        if (!overlappingBookings.isEmpty()) {
            throw new RuntimeException("Table is already booked for this time slot");
        }

        TableBooking booking = new TableBooking();
        booking.setCustomer(customer);
        booking.setTable(table);
        booking.setBookingDatetime(bookingDatetime);
        booking.setDurationHours(durationHours);
        booking.setPartySize(partySize);
        booking.setStatus(TableBooking.BookingStatus.CONFIRMED);
        TableBooking savedBooking = bookingRepository.save(booking);

        emailService.sendBookingConfirmationEmail(
                customer.getUser().getEmail(),
                customer.getUser().getUsername(),
                savedBooking);

        return savedBooking;
    }

    /**
     * Update booking — FIX: now also checks availability for the new time slot,
     * excluding the booking being updated itself.
     */
    @Transactional
    public TableBooking updateBooking(Long bookingId, Customer customer,
                                      LocalDateTime bookingDatetime,
                                      int durationHours, int partySize) {

        TableBooking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new RuntimeException("Booking not found"));

        if (!booking.getCustomer().getId().equals(customer.getId())) {
            throw new RuntimeException("You are not allowed to update this booking");
        }

        if (booking.getStatus() != TableBooking.BookingStatus.CONFIRMED) {
            throw new RuntimeException("Only confirmed bookings can be updated");
        }

        // FIX: Check overlap for the new time slot, excluding this booking itself
        LocalDateTime endTime = bookingDatetime.plusHours(durationHours);
        List<TableBooking> overlapping = bookingRepository
                .findOverlappingBookingsExcluding(booking.getTable(), bookingDatetime, endTime, bookingId);

        if (!overlapping.isEmpty()) {
            throw new RuntimeException("The new time slot is not available for this table");
        }

        booking.setBookingDatetime(bookingDatetime);
        booking.setDurationHours(durationHours);
        booking.setPartySize(partySize);

        TableBooking updatedBooking = bookingRepository.save(booking);

        emailService.sendBookingUpdateEmail(
                booking.getCustomer().getUser().getEmail(),
                booking.getCustomer().getUser().getUsername(),
                updatedBooking);

        return updatedBooking;
    }

    @Transactional
    public TableBooking cancelBooking(Long bookingId, Customer customer) {
        TableBooking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new RuntimeException("Booking not found"));

        if (!booking.getCustomer().getId().equals(customer.getId())) {
            throw new RuntimeException("You are not allowed to cancel this booking");
        }

        // FIX: Prevent cancelling an already-cancelled booking
        if (booking.getStatus() == TableBooking.BookingStatus.CANCELLED) {
            throw new RuntimeException("Booking is already cancelled");
        }

        booking.setStatus(TableBooking.BookingStatus.CANCELLED);
        TableBooking cancelledBooking = bookingRepository.save(booking);

        emailService.sendBookingCancellationEmail(
                booking.getCustomer().getUser().getEmail(),
                booking.getCustomer().getUser().getUsername(),
                cancelledBooking);

        return cancelledBooking;
    }

    public List<TableBooking> getCustomerBookings(Long customerId) {
        return bookingRepository.findByCustomerId(customerId);
    }
}