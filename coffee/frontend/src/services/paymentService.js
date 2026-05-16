import api from "./api";
import { toast } from "react-toastify";

/**
 * Step 1: Create Razorpay order on backend, returns razorpayOrderId.
 */
export async function createOrder(orderId, paymentMethod) {
  try {
    const { data } = await api.post("/payments/create-order", {
      orderId,
      paymentMethod,
    });
    return data.razorpayOrderId;
  } catch (e) {
    toast.error("Failed to initiate payment. Please try again.");
    throw e;
  }
}

/**
 * Step 2: After Razorpay checkout popup succeeds, verify the signature
 * with the backend. Backend marks the payment as COMPLETED.
 *
 * FIX: The original code called /payments/verify which did NOT exist in the
 * backend. We now call the correct endpoint that was added to PaymentController.
 * Endpoint: POST /payments/verify
 * Body: { razorpayOrderId, razorpayPaymentId, razorpaySignature }
 */
export async function verifyPayment({ razorpayOrderId, razorpayPaymentId, razorpaySignature }) {
  const { data } = await api.post("/payments/verify", {
    razorpayOrderId,
    razorpayPaymentId,
    razorpaySignature,
  });
  return data;
}

/**
 * Fetch the logged-in customer's payment history.
 * Uses: GET /payments/my
 */
export async function getMyPayments() {
  const { data } = await api.get("/payments/my");
  return data;
}