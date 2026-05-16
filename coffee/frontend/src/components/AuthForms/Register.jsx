import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { registerApi } from "../../services/authService";
import { toast } from "react-toastify";

export default function Register() {
  const nav = useNavigate();

  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
    role: "CUSTOMER",
    accessToken: "",
  });

  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await registerApi({
        username: form.username,
        password: form.password,
        email: form.email,
        role: form.role,
        accessToken: form.accessToken,
      });

      toast.success("Registered successfully!");

      setTimeout(() => nav("/login"), 1500);
    } catch (e) {
      toast.error(e?.response?.data || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid place-items-center" style={{ maxWidth: 600, margin: "0rem auto" }}>
      <div className="card" style={{ width: "180%", padding: "2rem" }}>
        <h2 className="section-title" style={{ textAlign: "center", marginBottom: 20 }}>
          Create Your Account
        </h2>
        <form onSubmit={submit}>
          <label>Username</label>
          <input
            className="input"
            value={form.username}
            onChange={(e) => setForm({ ...form, username: e.target.value })}
            placeholder="Choose a username"
            required
            autoComplete="username"
          />

          <label>Email</label>
          <input
            className="input"
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="Enter your email"
            required
            autoComplete="email"
          />

          <label>Password</label>
          <input
            className="input"
            type="password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            placeholder="Create a password"
            required
            autoComplete="new-password"
          />

          <label>Role</label>
          <select
            className="input"
            value={form.role}
            onChange={(e) => setForm({ ...form, role: e.target.value })}
            required
          >
            <option value="CUSTOMER">Customer</option>
            <option value="CHEF">Chef (requires Access Token)</option>
            <option value="WAITER">Waiter (requires Access Token)</option>
          </select>

          {(form.role === "CHEF" || form.role === "WAITER") && (
            <>
              <label>Access Token (from Admin)</label>
              <input
                className="input"
                value={form.accessToken}
                onChange={(e) => setForm({ ...form, accessToken: e.target.value })}
                placeholder="Enter staff access token"
                required
              />
            </>
          )}

          <div className="actions" style={{ marginTop: 20 }}>
            <button className="btn" type="submit" disabled={loading} style={{ width: "100%" }}>
              {loading ? "Please wait..." : "Register"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}