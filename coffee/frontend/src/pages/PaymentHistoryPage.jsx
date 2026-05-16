import { useEffect, useState } from "react";
import { getMyPayments } from "../services/paymentService";
import { toast } from "react-toastify";
import { FaReceipt, FaCheckCircle, FaTimesCircle, FaClock, FaUndo } from "react-icons/fa";
import coffeeImage from "../assets/stock-of-mix-a-cup-coffee-latte-more-motive-top-view-foodgraphy-generative-ai-photo-removebg-preview.png";

const STATUS_META = {
  COMPLETED: { label: "Paid",     cls: "success", icon: <FaCheckCircle /> },
  PENDING:   { label: "Pending",  cls: "warning", icon: <FaClock /> },
  FAILED:    { label: "Failed",   cls: "danger",  icon: <FaTimesCircle /> },
  REFUNDED:  { label: "Refunded", cls: "secondary", icon: <FaUndo /> },
};

export default function PaymentHistoryPage() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    getMyPayments()
      .then(setPayments)
      .catch(() => toast.error("Failed to load payment history."))
      .finally(() => setLoading(false));
  }, []);

  const total = payments
    .filter(p => p.paymentStatus === "COMPLETED")
    .reduce((s, p) => s + (p.paymentAmount || 0), 0);

  return (
    <div style={{ maxWidth: 860, margin: "0 auto" }}>
      {/* Header */}
      <div className="card" style={{ display: "flex", alignItems: "center", gap: 20, marginBottom: 24 }}>
        <img src={coffeeImage} alt="coffee" style={{ width: 70, height: 70, objectFit: "contain" }} />
        <div>
          <h1 className="section-title" style={{ marginBottom: 4 }}>
            <FaReceipt /> Payment History
          </h1>
          <p className="muted" style={{ margin: 0 }}>
            All your transactions at JavasBite Coffee Hub
          </p>
        </div>
        {payments.length > 0 && (
          <div style={{ marginLeft: "auto", textAlign: "right" }}>
            <p className="muted" style={{ margin: 0, fontSize: "0.85rem" }}>Total Spent</p>
            <p style={{ margin: 0, fontSize: "1.8rem", fontWeight: 800, color: "var(--brand-2)" }}>
              Rs. {total.toFixed(2)}
            </p>
          </div>
        )}
      </div>

      {/* Table */}
      {loading ? (
        <p className="muted text-center">Loading payments...</p>
      ) : payments.length === 0 ? (
        <div className="card text-center" style={{ padding: "3rem" }}>
          <img src={coffeeImage} alt="no payments" style={{ width: 100, opacity: 0.4, marginBottom: 16 }} />
          <p className="muted">No payments found yet. Place your first order!</p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {payments.map(p => {
            const meta = STATUS_META[p.paymentStatus] || STATUS_META.PENDING;
            return (
              <div key={p.id} className="card" style={{ display: "flex", alignItems: "center", gap: 20, padding: "18px 24px" }}>
                <div style={{
                  width: 48, height: 48, borderRadius: "50%",
                  background: "var(--ui-bg)", display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 20, flexShrink: 0,
                  color: `var(--${meta.cls === "secondary" ? "muted" : meta.cls})`
                }}>
                  {meta.icon}
                </div>

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                    <strong>Order #{p.foodOrderId || "—"}</strong>
                    <span className={"badge " + meta.cls}>{meta.label}</span>
                    {p.paymentMethod && (
                      <span className="badge">{p.paymentMethod}</span>
                    )}
                  </div>
                  {p.transactionId && (
                    <p style={{ margin: "4px 0 0", fontSize: "0.78rem", color: "var(--muted)", fontFamily: "monospace" }}>
                      TXN: {p.transactionId}
                    </p>
                  )}
                  {p.paymentDatetime && (
                    <p style={{ margin: "2px 0 0", fontSize: "0.82rem", color: "var(--muted)" }}>
                      {new Date(p.paymentDatetime).toLocaleString()}
                    </p>
                  )}
                </div>

                <div style={{ textAlign: "right", flexShrink: 0 }}>
                  <p style={{
                    margin: 0,
                    fontSize: "1.4rem",
                    fontWeight: 700,
                    color: p.paymentStatus === "COMPLETED" ? "var(--success)"
                         : p.paymentStatus === "REFUNDED"  ? "var(--muted)"
                         : p.paymentStatus === "FAILED"    ? "var(--danger)"
                         : "var(--warning)"
                  }}>
                    Rs. {(p.paymentAmount || 0).toFixed(2)}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
