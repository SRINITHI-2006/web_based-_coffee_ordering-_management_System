package com.smartcoffeehub.service;

import com.smartcoffeehub.entity.Payment;
import com.smartcoffeehub.entity.TableBooking;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import java.time.format.DateTimeFormatter;

@Service
public class EmailService {

    private static final Logger logger = LoggerFactory.getLogger(EmailService.class);

    @Autowired
    private JavaMailSender mailSender;

    /**
     * Internal helper — sends the message and swallows any transport errors
     * so that a missing/misconfigured SMTP server never crashes a booking or
     * payment flow.
     */
    private void trySend(SimpleMailMessage message) {
        try {
            mailSender.send(message);
        } catch (Exception e) {
            // Log as warning — do NOT rethrow; email is best-effort
            logger.warn("Email could not be sent to {}: {}", message.getTo(), e.getMessage());
        }
    }

    // Welcome email on registration
    public void sendWelcomeEmail(String to, String username) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(to);
        message.setSubject("Welcome to JavasBite Coffee Hub!");

        String body = "Dear " + username + ",\n\n" +
                "Welcome to JavasBite Coffee Hub! ☕\n\n" +
                "Your account has been successfully created and verified.\n\n" +
                "You can now:\n" +
                "- Browse our delicious menu \n" +
                "- Book tables for dining \n" +
                "- Place online orders \n" +
                "- Track your order in real-time \n\n" +
                "We look forward to serving you the finest coffee experience.\n\n" +
                "Happy Dining!\n\n" +
                "Best regards,\n" +
                "☕ JavasBite Coffee Hub Team";

        message.setText(body);
        trySend(message);
    }

    // Email for new booking
    public void sendBookingConfirmationEmail(String to, String username, TableBooking booking) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(to);
        message.setSubject("Your Table Booking is Confirmed - JavasBite Coffee Hub");

        String body = "Dear " + username + ",\n\n" +
                "Your table has been successfully booked ✅\n\n" +
                "Booking Details:\n" +
                "- Table ID: " + booking.getTable().getId() + "\n" +
                "- Date & Time: " + booking.getBookingDatetime() + "\n" +
                "- Duration: " + booking.getDurationHours() + " hours\n" +
                "- Party Size: " + booking.getPartySize() + "\n\n" +
                "We look forward to hosting you at JavasBite Coffee Hub ☕.\n\n" +
                "Best regards,\n" +
                "JavasBite Coffee Hub Team";

        message.setText(body);
        trySend(message);
    }

    // Email for booking update
    public void sendBookingUpdateEmail(String to, String username, TableBooking booking) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(to);
        message.setSubject("Your Table Booking is Updated - JavasBite Coffee Hub");

        String body = "Dear " + username + ",\n\n" +
                "Your table booking has been updated ✏️\n\n" +
                "Updated Booking Details:\n" +
                "- Table ID: " + booking.getTable().getId() + "\n" +
                "- Date & Time: " + booking.getBookingDatetime() + "\n" +
                "- Duration: " + booking.getDurationHours() + " hours\n" +
                "- Party Size: " + booking.getPartySize() + "\n\n" +
                "We look forward to seeing you at JavasBite Coffee Hub ☕.\n\n" +
                "Best regards,\n" +
                "JavasBite Coffee Hub Team";

        message.setText(body);
        trySend(message);
    }

    // Email for booking cancellation
    public void sendBookingCancellationEmail(String to, String username, TableBooking booking) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(to);
        message.setSubject("Your Table Booking is Cancelled - JavasBite Coffee Hub");

        String body = "Dear " + username + ",\n\n" +
                "Your table booking has been cancelled ❌\n\n" +
                "Cancelled Booking Details:\n" +
                "- Table ID: " + booking.getTable().getId() + "\n" +
                "- Date & Time: " + booking.getBookingDatetime() + "\n" +
                "- Party Size: " + booking.getPartySize() + "\n\n" +
                "We hope to serve you again soon at JavasBite Coffee Hub ☕.\n\n" +
                "Best regards,\n" +
                "JavasBite Coffee Hub Team";

        message.setText(body);
        trySend(message);
    }

    // Email for refund confirmation
    public void sendRefundConfirmationEmail(String to, String username, Payment payment) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(to);
        message.setSubject("Refund Processed - JavasBite Coffee Hub");

        String formattedDate = payment.getPaymentDatetime()
                .format(DateTimeFormatter.ofPattern("dd-MM-yyyy HH:mm:ss"));

        String body = "Dear " + username + ",\n\n" +
                "Your refund for payment transaction ID " + payment.getTransactionId() + " has been successfully processed ✅\n\n" +
                "Refund Details:\n" +
                "- Amount: ₹" + payment.getPaymentAmount().setScale(2) + "\n" +
                "- Transaction ID: " + payment.getTransactionId() + "\n" +
                "- Processed On: " + formattedDate + "\n\n" +
                "The refunded amount will be credited to your original payment source shortly, as per your bank's policy.\n\n" +
                "We apologize for any inconvenience.\n\n" +
                "Best regards,\n" +
                "☕ JavasBite Coffee Hub Team";

        message.setText(body);
        trySend(message);
    }
}
