import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { loginApi, decodeJwt } from "../services/authService";
import { useAuth } from "../context/AuthContext";
import coffeeImage from "../assets/stock-of-mix-a-cup-coffee-latte-more-motive-top-view-foodgraphy-generative-ai-photo-removebg-preview.png";
import customerImage from "../assets/customerImage.webp";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: "", password: "" });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const token = await loginApi(form.username, form.password);
      const payload = decodeJwt(token);
      login(token);
      toast.success("Login successful!");
      switch (payload.role) {
        case "ADMIN":   navigate("/dashboard/admin"); break;
        case "CUSTOMER": navigate("/dashboard/customer"); break;
        case "CHEF":    navigate("/dashboard/chef"); break;
        case "WAITER":  navigate("/dashboard/waiter"); break;
        default:        navigate("/");
      }
    } catch (e) {
      toast.error(e?.response?.data || "Login failed. Please check your credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: "85vh",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "24px 16px"
    }}>
      <div style={{
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gap: 0,
        maxWidth: 900,
        width: "100%",
        background: "var(--card)",
        border: "1px solid var(--border)",
        borderRadius: 20,
        overflow: "hidden",
        boxShadow: "0 20px 60px rgba(0,0,0,0.4)"
      }}>
        {/* Left — Brand Panel */}
        <div style={{
          background: "radial-gradient(ellipse at 30% 20%, rgba(111,59,255,0.4), transparent 60%), radial-gradient(ellipse at 80% 80%, rgba(255,123,84,0.3), transparent 60%), var(--ui-bg)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "48px 32px",
          gap: 24,
          textAlign: "center"
        }}>
          <img
            src={coffeeImage}
            alt="JavasBite coffee"
            style={{ width: 200, height: 200, objectFit: "contain", filter: "drop-shadow(0 8px 24px rgba(111,59,255,0.4))" }}
          />
          <img
            src={customerImage}
            alt="Customer"
            style={{ width: 72, height: 72, borderRadius: "50%", objectFit: "cover", border: "3px solid var(--brand)", boxShadow: "0 4px 16px rgba(111,59,255,0.3)" }}
          />
          <div>
            <h2 style={{ margin: 0, fontSize: "1.6rem", fontWeight: 800 }}>JavasBite Coffee Hub</h2>
            <p style={{ color: "var(--muted)", margin: "8px 0 0", fontSize: "0.95rem" }}>
              Where exceptional cuisine meets elegant dining
            </p>
          </div>
        </div>

        {/* Right — Form Panel */}
        <div style={{ padding: "48px 40px", display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <h2 style={{ margin: "0 0 8px", fontSize: "1.8rem", fontWeight: 700 }}>Sign In</h2>
          <p style={{ color: "var(--muted)", margin: "0 0 28px", fontSize: "0.95rem" }}>
            Welcome back! Please enter your details.
          </p>

          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <label>Username</label>
            <input
              className="input"
              type="text"
              placeholder="Enter your username"
              value={form.username}
              autoComplete="username"
              required
              onChange={e => setForm({ ...form, username: e.target.value })}
            />

            <label>Password</label>
            <input
              className="input"
              type="password"
              placeholder="Enter your password"
              value={form.password}
              autoComplete="current-password"
              required
              onChange={e => setForm({ ...form, password: e.target.value })}
            />

            <button
              className="btn full-width"
              type="submit"
              disabled={loading}
              style={{ marginTop: 20 }}
            >
              {loading ? "Signing in…" : "Sign In"}
            </button>
          </form>

          <p style={{ textAlign: "center", marginTop: 20, color: "var(--muted)", fontSize: "0.9rem" }}>
            Don't have an account?{" "}
            <Link to="/register" style={{ color: "var(--brand)", fontWeight: 600 }}>
              Create one
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
