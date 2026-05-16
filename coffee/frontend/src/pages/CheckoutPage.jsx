import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { getMyBookings } from "../services/bookingService";
import { placeDineInOrder } from "../services/orderService";
import { createOrder, verifyPayment } from "../services/paymentService";
import { toast } from "react-toastify";
import { FaCheckCircle, FaReceipt } from "react-icons/fa";
import coffeeImage from "../assets/stock-of-mix-a-cup-coffee-latte-more-motive-top-view-foodgraphy-generative-ai-photo-removebg-preview.png";

// FIX: Read Razorpay key from environment variable instead of hardcoding
const RAZORPAY_KEY = import.meta.env.VITE_RAZORPAY_KEY || "rzp_test_RDTUVnolLPouAA";
const TAX_RATE = 0.10;

export default function CheckoutPage() {
  const { user } = useAuth();
  const nav = useNavigate();
  const { cartItems, clearCart } = useCart();
  const [bookings, setBookings] = useState([]);
  const [form, setForm] = useState({
    tableBookingId: "",
    specialInstructions: "",
    paymentMethod: "CARD",
  });
  const [loading, setLoading] = useState(false);
  const [confirmation, setConfirmation] = useState(null);

  const subtotal = cartItems.reduce((s, i) => s + i.price * i.quantity, 0);
  const tax = subtotal * TAX_RATE;
  const total = subtotal + tax;

  useEffect(() => {
    if (!user) return;
    getMyBookings(user.token)
      .then((d) => setBookings(d.filter((b) => b.status === "CONFIRMED")))
      .catch(() => toast.error("Failed to load bookings."));
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (cartItems.length === 0) { toast.error("Cart is empty!"); return; }
    if (!form.tableBookingId) { toast.error("Please select a booking."); return; }

    setLoading(true);
    try {
      // Step 1: Place the food order
      const orderPayload = {
        tableBooking: { id: parseInt(form.tableBookingId) },
        specialInstructions: form.specialInstructions,
        items: cartItems.map((item) => ({
          quantity: item.quantity,
          customizations: item.customizations || "",
          menuItem: { id: item.id },
        })),
      };
      const newOrder = await placeDineInOrder(orderPayload);

      // Step 2: Create Razorpay order
      const razorpayOrderId = await createOrder(newOrder.id, form.paymentMethod);

      // Step 3: Open Razorpay checkout popup
      const options = {
        key: RAZORPAY_KEY,
        amount: Math.round(total * 100),
        currency: "INR",
        name: "JavasBite Coffee Hub",
        description: "Order #" + newOrder.id,
        image: coffeeImage,
        order_id: razorpayOrderId,
        handler: async function (response) {
          // FIX: loading is still true here — keep it until verify completes
          try {
            const verified = await verifyPayment({
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            });
            clearCart();
            setConfirmation({
              orderId: newOrder.id,
              transactionId: verified.transactionId || response.razorpay_payment_id,
              amount: total,
            });
            toast.success("Payment verified! Your order has been placed.");
          } catch (err) {
            toast.error("Payment verification failed. Please contact support.");
          } finally {
            setLoading(false); // FIX: always reset loading after handler completes
          }
        },
        prefill: { name: user.username, email: user.email || "" },
        notes: { address: "JavasBite Restaurant" },
        theme: { color: "#6f3bff" },
        modal: {
          ondismiss: () => {
            // FIX: Reset loading when user dismisses the payment popup
            toast.warning("Payment cancelled.");
            setLoading(false);
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on("payment.failed", (resp) => {
        toast.error("Payment failed: " + resp.error.description);
        setLoading(false); // FIX: Reset loading on payment failure
      });
      rzp.open();
      // NOTE: Do NOT setLoading(false) here — wait for handler/dismiss/failure callbacks
    } catch (err) {
      toast.error(err?.response?.data || "Failed to place order. Please try again.");
      setLoading(false);
    }
  };

  // Order Confirmation Screen
  if (confirmation) {
    return (
      <div style={{ maxWidth: 560, margin: "3rem auto", textAlign: "center" }}>
        <div className="card" style={{ padding: "2.5rem" }}>
          <img
            src={coffeeImage}
            alt="coffee"
            style={{ width: 80, height: 80, objectFit: "contain", marginBottom: 8 }}
          />
          <FaCheckCircle size={48} color="var(--success)" style={{ marginBottom: 12 }} />
          <h2 className="section-title" style={{ justifyContent: "center", color: "var(--success)" }}>
            Order Confirmed!
          </h2>
          <p className="muted">
            Your payment is verified and the kitchen has been notified.
          </p>
          <div
            style={{
              background: "var(--ui-bg)",
              borderRadius: 12,
              padding: "1rem 1.5rem",
              margin: "1.5rem 0",
              textAlign: "left",
            }}
          >
            <p style={{ margin: "6px 0" }}>
              <strong>Order ID:</strong> ORD_{String(confirmation.orderId).padStart(4, "0")}
            </p>
            <p style={{ margin: "6px 0" }}>
              <strong>Transaction ID:</strong>{" "}
              <code style={{ fontSize: "0.8rem", color: "var(--muted)" }}>
                {confirmation.transactionId}
              </code>
            </p>
            <p style={{ margin: "6px 0" }}>
              <strong>Amount Paid:</strong>{" "}
              <span style={{ color: "var(--brand-2)", fontWeight: 700 }}>
                ₹{confirmation.amount.toFixed(2)}
              </span>
            </p>
            <p style={{ margin: "6px 0" }}>
              <strong>Est. Prep Time:</strong> 15–25 minutes
            </p>
          </div>
          <div
            style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}
          >
            <button className="btn" onClick={() => nav("/history/orders")}>
              <FaReceipt /> View Orders
            </button>
            <button className="btn secondary" onClick={() => nav("/history/payments")}>
              Payment History
            </button>
            <button className="btn secondary" onClick={() => nav("/menu")}>
              Order More
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="checkout-page">
      <h1 className="section-title text-center">Checkout</h1>
      <div className="checkout-grid">
        {/* Order Summary */}
        <div className="card">
          <h3 className="section-title">
            <img
              src={coffeeImage}
              alt=""
              style={{ width: 32, height: 32, objectFit: "contain" }}
            />
            Order Summary
          </h3>
          <ul className="order-details-list">
            {cartItems.map((item) => (
              <li key={item.id} style={{ display: "flex", justifyContent: "space-between" }}>
                <span>
                  {item.quantity} x {item.itemName}
                </span>
                <strong>₹{(item.price * item.quantity).toFixed(2)}</strong>
              </li>
            ))}
          </ul>
          <div style={{ borderTop: "1px solid var(--border)", paddingTop: 12, marginTop: 8 }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                color: "var(--muted)",
                marginBottom: 6,
              }}
            >
              <span>Subtotal</span>
              <span>₹{subtotal.toFixed(2)}</span>
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                color: "var(--muted)",
                marginBottom: 10,
              }}
            >
              <span>Tax (10%)</span>
              <span>₹{tax.toFixed(2)}</span>
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontWeight: 700,
                fontSize: "1.2rem",
              }}
            >
              <span>Total</span>
              <span style={{ color: "var(--brand-2)" }}>₹{total.toFixed(2)}</span>
            </div>
          </div>
        </div>

        {/* Dine-In Details */}
        <div className="card">
          <h3 className="section-title">Dine-In Details</h3>
          <form onSubmit={handleSubmit}>
            <label>Select Confirmed Booking *</label>
            <select
              className="input"
              value={form.tableBookingId}
              onChange={(e) => setForm({ ...form, tableBookingId: e.target.value })}
              required
            >
              <option value="">-- Select a booking --</option>
              {bookings.map((b) => (
                <option key={b.id} value={b.id}>
                  Booking #{b.id} - Table {b.table?.tableNumber} on{" "}
                  {new Date(b.bookingDatetime).toLocaleString()}
                </option>
              ))}
            </select>
            {bookings.length === 0 && (
              <p className="muted" style={{ fontSize: "0.85rem", marginTop: 6 }}>
                No confirmed bookings.{" "}
                <a href="/dashboard/customer" style={{ color: "var(--brand)" }}>
                  Book a table first.
                </a>
              </p>
            )}

            <label>Payment Method</label>
            <select
              className="input"
              value={form.paymentMethod}
              onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })}
            >
              <option value="CARD">Card</option>
              <option value="UPI">UPI</option>
              <option value="WALLET">Wallet</option>
            </select>

            <label>Special Instructions</label>
            <textarea
              className="input"
              rows={3}
              placeholder="e.g. No onion, extra spicy, lactose free..."
              value={form.specialInstructions}
              onChange={(e) => setForm({ ...form, specialInstructions: e.target.value })}
            />

            <div style={{ marginTop: 20 }}>
              <button
                className="btn full-width"
                type="submit"
                disabled={loading || cartItems.length === 0 || !form.tableBookingId}
              >
                {loading ? "Processing..." : `Pay ₹${total.toFixed(2)} via Razorpay`}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}