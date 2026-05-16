package com.smartcoffeehub.service;

import com.smartcoffeehub.dto.PaymentResponse;
import com.smartcoffeehub.entity.Customer;
import com.smartcoffeehub.entity.FoodOrder;
import com.smartcoffeehub.entity.Payment;
import com.smartcoffeehub.entity.Notification;
import com.smartcoffeehub.repository.FoodOrderRepository;
import com.smartcoffeehub.repository.PaymentRepository;
import com.razorpay.Order;
import com.razorpay.RazorpayClient;
import com.razorpay.RazorpayException;
import com.razorpay.Utils;
import org.json.JSONObject;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class PaymentService {

    private static final Logger logger = LoggerFactory.getLogger(PaymentService.class);

    @Value("${razorpay.keySecret}")
    private String razorpaySecretKey;

    @Value("${razorpay.webhookSecret}")
    private String razorpayWebhookSecret;

    @Autowired
    private PaymentRepository paymentRepository;

    @Autowired
    private FoodOrderRepository foodOrderRepository;

    @Autowired
    private RazorpayClient razorpayClient;

    @Autowired
    private EmailService emailService;

    @Autowired
    private NotificationService notificationService;

    /**
     * Creates a Razorpay Order and saves Payment in DB.
     * Idempotent: if a PENDING payment already exists for this order, the existing
     * Razorpay order ID is returned instead of creating a duplicate.
     */
    @Transactional
    public String createOrder(Long orderId, String paymentMethod) throws RazorpayException {
        FoodOrder order = foodOrderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found with ID: " + orderId));

        if (paymentRepository.existsByFoodOrder_IdAndPaymentStatus(orderId, Payment.PaymentStatus.COMPLETED)) {
            throw new RuntimeException("Order #" + orderId + " has already been paid successfully.");
        }

        var existingPending = paymentRepository.findByFoodOrder_IdAndPaymentStatus(
                orderId, Payment.PaymentStatus.PENDING);
        if (existingPending.isPresent() && existingPending.get().getGatewayOrderId() != null) {
            logger.info("Reusing existing PENDING payment for order {}: gatewayOrderId={}",
                    orderId, existingPending.get().getGatewayOrderId());
            return existingPending.get().getGatewayOrderId();
        }

        BigDecimal amount = order.getTotalAmount();
        int amountInPaise = amount.multiply(new BigDecimal(100)).intValue();

        JSONObject orderRequest = new JSONObject();
        orderRequest.put("amount", amountInPaise);
        orderRequest.put("currency", "INR");
        orderRequest.put("receipt", "order_rcptid_" + orderId);

        logger.info("Creating Razorpay Order: {}", orderRequest.toString());
        Order razorpayOrder = razorpayClient.orders.create(orderRequest);

        Payment payment = new Payment();
        payment.setFoodOrder(order);
        payment.setTableBooking(order.getTableBooking());
        payment.setPaymentAmount(amount);
        if (paymentMethod != null) {
            payment.setPaymentMethod(Payment.PaymentMethod.valueOf(paymentMethod.toUpperCase()));
        }
        payment.setPaymentStatus(Payment.PaymentStatus.PENDING);
        payment.setPaymentDatetime(LocalDateTime.now());
        payment.setGatewayOrderId(razorpayOrder.get("id"));

        paymentRepository.save(payment);
        return razorpayOrder.get("id");
    }

    @Transactional
    public void handlePaymentCallback(String payload, String signature) {
        try {
            logger.info("Verifying Razorpay webhook callback...");

            boolean isValid = Utils.verifyWebhookSignature(payload, signature, razorpayWebhookSecret);
            if (!isValid) {
                throw new RuntimeException("Invalid Razorpay signature");
            }

            JSONObject jsonPayload = new JSONObject(payload);
            JSONObject paymentEntity = jsonPayload
                    .getJSONObject("payload")
                    .getJSONObject("payment")
                    .getJSONObject("entity");

            String razorpayOrderId = paymentEntity.getString("order_id");
            String razorpayPaymentId = paymentEntity.getString("id");
            String status = paymentEntity.getString("status");

            logger.info("Callback received for Order: {}, Payment: {}, Status: {}",
                    razorpayOrderId, razorpayPaymentId, status);

            Payment payment = paymentRepository.findByGatewayOrderId(razorpayOrderId)
                    .orElseThrow(() -> new RuntimeException(
                            "Payment not found for Razorpay orderId: " + razorpayOrderId));

            if (payment.getPaymentStatus() == Payment.PaymentStatus.COMPLETED
                    || payment.getPaymentStatus() == Payment.PaymentStatus.REFUNDED) {
                logger.info("Webhook skipped — payment {} already in terminal state: {}",
                        razorpayOrderId, payment.getPaymentStatus());
                return;
            }

            if ("captured".equalsIgnoreCase(status)) {
                payment.setPaymentStatus(Payment.PaymentStatus.COMPLETED);
                if (payment.getFoodOrder() != null && payment.getFoodOrder().getCustomer() != null) {
                    String customerName = payment.getFoodOrder().getCustomer().getFirstName();
                    String message = String.format(
                            "Hi %s, your payment of ₹%.2f for order #%d was successful.",
                            customerName,
                            payment.getPaymentAmount(),
                            payment.getFoodOrder().getId());
                    notificationService.sendNotification(
                            payment.getFoodOrder().getCustomer().getUser(),
                            message,
                            Notification.NotificationType.PAYMENT_SUCCESS);
                }
            } else {
                payment.setPaymentStatus(Payment.PaymentStatus.FAILED);
            }

            payment.setTransactionId(razorpayPaymentId);
            payment.setPaymentDatetime(LocalDateTime.now());
            payment.setGatewayResponse(paymentEntity.toString());
            paymentRepository.save(payment);

            logger.info("Payment updated successfully for Order ID: {}", razorpayOrderId);
        } catch (Exception e) {
            logger.error("Error processing Razorpay callback: {}", e.getMessage(), e);
            throw new RuntimeException("Payment verification failed", e);
        }
    }

    /**
     * FIX: Now returns PaymentResponse DTO instead of raw Payment entity,
     * avoiding LazyInitializationException and entity exposure.
     */
    @Transactional
    public PaymentResponse processRefund(Long paymentId) throws RazorpayException {
        Payment payment = paymentRepository.findById(paymentId)
                .orElseThrow(() -> new RuntimeException("Payment not found with ID: " + paymentId));

        if (payment.getPaymentStatus() != Payment.PaymentStatus.COMPLETED) {
            throw new RuntimeException("Only completed payments can be refunded.");
        }

        // FIX: Guard against missing transactionId (PENDING payment that was never captured)
        if (payment.getTransactionId() == null || payment.getTransactionId().isBlank()) {
            throw new RuntimeException("Cannot refund: no Razorpay transaction ID found for this payment.");
        }

        JSONObject refundRequest = new JSONObject();
        refundRequest.put("amount", payment.getPaymentAmount().multiply(new BigDecimal(100)).intValue());
        refundRequest.put("speed", "normal");

        com.razorpay.Refund refund = razorpayClient.payments.refund(
                payment.getTransactionId(), refundRequest);

        payment.setPaymentStatus(Payment.PaymentStatus.REFUNDED);
        payment.setGatewayResponse(refund.toString());
        Payment refundedPayment = paymentRepository.save(payment);

        // Send email — safe because we're inside @Transactional (LAZY loads work here)
        if (refundedPayment.getFoodOrder() != null
                && refundedPayment.getFoodOrder().getCustomer() != null) {
            String customerEmail = refundedPayment.getFoodOrder().getCustomer().getEmail();
            String customerName = refundedPayment.getFoodOrder().getCustomer().getFirstName();
            emailService.sendRefundConfirmationEmail(customerEmail, customerName, refundedPayment);
        }

        return convertToDto(refundedPayment);
    }

    @Transactional(readOnly = true)
    public List<PaymentResponse> getAllPayments() {
        return paymentRepository.findAll().stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public Payment verifyPayment(String razorpayOrderId, String razorpayPaymentId,
                                  String razorpaySignature) {
        try {
            JSONObject attributes = new JSONObject();
            attributes.put("razorpay_order_id", razorpayOrderId);
            attributes.put("razorpay_payment_id", razorpayPaymentId);
            attributes.put("razorpay_signature", razorpaySignature);
            Utils.verifyPaymentSignature(attributes, razorpaySecretKey);
        } catch (Exception e) {
            throw new RuntimeException("Payment signature verification failed: " + e.getMessage());
        }

        Payment payment = paymentRepository.findByGatewayOrderId(razorpayOrderId)
                .orElseThrow(() -> new RuntimeException(
                        "Payment record not found for order: " + razorpayOrderId));

        if (payment.getPaymentStatus() == Payment.PaymentStatus.COMPLETED) {
            logger.info("verifyPayment: payment {} already COMPLETED, returning without re-processing.",
                    razorpayOrderId);
            return payment;
        }

        payment.setPaymentStatus(Payment.PaymentStatus.COMPLETED);
        payment.setTransactionId(razorpayPaymentId);
        payment.setPaymentDatetime(LocalDateTime.now());
        Payment saved = paymentRepository.save(payment);

        if (saved.getFoodOrder() != null && saved.getFoodOrder().getCustomer() != null) {
            String name = saved.getFoodOrder().getCustomer().getFirstName();
            String msg = String.format(
                    "Hi %s, your payment of ₹%.2f for order #%d was successful.",
                    name, saved.getPaymentAmount(), saved.getFoodOrder().getId());
            notificationService.sendNotification(
                    saved.getFoodOrder().getCustomer().getUser(),
                    msg,
                    Notification.NotificationType.PAYMENT_SUCCESS);
        }

        return saved;
    }

    @Transactional(readOnly = true)
    public List<PaymentResponse> getPaymentsByCustomer(Customer customer) {
        return paymentRepository.findByFoodOrder_Customer(customer).stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    private PaymentResponse convertToDto(Payment payment) {
        PaymentResponse dto = new PaymentResponse();
        dto.setId(payment.getId());
        dto.setPaymentAmount(payment.getPaymentAmount());
        dto.setPaymentMethod(payment.getPaymentMethod());
        dto.setPaymentStatus(payment.getPaymentStatus());
        dto.setTransactionId(payment.getTransactionId());
        dto.setPaymentDatetime(payment.getPaymentDatetime());

        if (payment.getFoodOrder() != null) {
            dto.setFoodOrderId(payment.getFoodOrder().getId());
        }
        if (payment.getTableBooking() != null) {
            dto.setTableBookingId(payment.getTableBooking().getId());
        }
        return dto;
    }
}