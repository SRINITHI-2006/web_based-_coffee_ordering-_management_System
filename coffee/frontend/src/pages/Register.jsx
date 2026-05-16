import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { registerApi } from "../services/authService";
import customerImage from "../assets/customerImage.webp";
import chefImage from "../assets/chef-face-3d-rendering-icon-illustration-free-png.webp";
import waiterImage from "../assets/waiter-avatar-3d-icon-png-download-12341389.webp";
import coffeeImage from "../assets/stock-of-mix-a-cup-coffee-latte-more-motive-top-view-foodgraphy-generative-ai-photo-removebg-preview.png";

const ROLE_META = {
  CUSTOMER: { image: customerImage, label: "Customer", color: "#6f3bff", desc: "Book tables, place orders, and track your dining experience." },
  CHEF:     { image: chefImage,    label: "Chef",     color: "#ff7b54", desc: "Manage the kitchen, update order statuses and prep times." },
  WAITER:   { image: waiterImage,  label: "Waiter",   color: "#22c55e", desc: "Serve ready orders and manage table assignments." },
};

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: "", password: "", email: "", role: "CUSTOMER", accessToken: "" });
  const [loading, setLoading] = useState(false);

  const roleMeta = ROLE_META[form.role] || ROLE_META.CUSTOMER;

  const handleRoleChange = (e) => setForm({ ...form, role: e.target.value, accessToken: "" });

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await registerApi({ username: form.username, password: form.password, email: form.email, role: form.role, accessToken: form.accessToken });
      toast.success("Registration successful! You can now log in.");
      setTimeout(() => navigate("/login"), 1800);
    } catch (e) {
      toast.error(e?.response?.data || "Registration failed. Please try again.");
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
        {/* Left — Role Showcase Panel */}
        <div style={{
          background: `radial-gradient(ellipse at 30% 20%, ${roleMeta.color}44, transparent 60%), radial-gradient(ellipse at 80% 80%, rgba(255,123,84,0.2), transparent 60%), var(--ui-bg)`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "48px 32px",
          gap: 20,
          textAlign: "center",
          transition: "background 0.5s ease"
        }}>
          <img
            src={coffeeImage}
            alt="JavasBite coffee"
            style={{ width: 100, height: 100, objectFit: "contain", opacity: 0.7 }}
          />
          <img
            key={form.role}
            src={roleMeta.image}
            alt={roleMeta.label}
            style={{
              width: 130,
              height: 130,
              borderRadius: "50%",
              objectFit: "cover",
              border: `4px solid ${roleMeta.color}`,
              boxShadow: `0 8px 32px ${roleMeta.color}55`,
              transition: "all 0.3s ease"
            }}
          />
          <div>
            <span style={{
              display: "inline-block",
              background: `${roleMeta.color}22`,
              color: roleMeta.color,
              border: `1px solid ${roleMeta.color}55`,
              borderRadius: 999,
              padding: "4px 14px",
              fontSize: "0.8rem",
              fontWeight: 700,
              textTransform: "uppercase",
              letterSpacing: 1,
              marginBottom: 10
            }}>
              {roleMeta.label}
            </span>
            <h2 style={{ margin: "0 0 8px", fontSize: "1.5rem", fontWeight: 800 }}>JavasBite Coffee Hub</h2>
            <p style={{ color: "var(--muted)", margin: 0, fontSize: "0.9rem", lineHeight: 1.6 }}>
              {roleMeta.desc}
            </p>
          </div>
        </div>

        {/* Right — Form Panel */}
        <div style={{ padding: "40px", display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <h2 style={{ margin: "0 0 6px", fontSize: "1.8rem", fontWeight: 700 }}>Create Account</h2>
          <p style={{ color: "var(--muted)", margin: "0 0 24px", fontSize: "0.9rem" }}>
            Join JavasBite — select your role to begin.
          </p>

          <form onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: 2 }}>
            <label>Username</label>
            <input className="input" type="text" placeholder="Choose a username" required
              value={form.username} autoComplete="username"
              onChange={e => setForm({ ...form, username: e.target.value })} />

            <label>Email</label>
            <input className="input" type="email" placeholder="your@email.com" required
              value={form.email} autoComplete="email"
              onChange={e => setForm({ ...form, email: e.target.value })} />

            <label>Password</label>
            <input className="input" type="password" placeholder="Create a strong password" required
              value={form.password} autoComplete="new-password"
              onChange={e => setForm({ ...form, password: e.target.value })} />

            <label>Register As</label>
            <select className="input" value={form.role} onChange={handleRoleChange} required>
              <option value="CUSTOMER">Customer</option>
              <option value="CHEF">Chef</option>
              <option value="WAITER">Waiter</option>
            </select>

            {(form.role === "CHEF" || form.role === "WAITER") && (
              <>
                <label>Staff Access Token *</label>
                <input className="input" type="text" placeholder="Token provided by Admin" required
                  value={form.accessToken}
                  onChange={e => setForm({ ...form, accessToken: e.target.value })} />
                <p style={{ color: "var(--muted)", fontSize: "0.8rem", margin: "4px 0 0" }}>
                  Contact your admin to receive an access token.
                </p>
              </>
            )}

            <button className="btn full-width" type="submit" disabled={loading} style={{ marginTop: 18 }}>
              {loading ? "Creating account…" : "Create Account"}
            </button>
          </form>

          <p style={{ textAlign: "center", marginTop: 18, color: "var(--muted)", fontSize: "0.9rem" }}>
            Already have an account?{" "}
            <Link to="/login" style={{ color: "var(--brand)", fontWeight: 600 }}>Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
