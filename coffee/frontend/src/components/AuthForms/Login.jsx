import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { loginApi, decodeJwt } from "../../services/authService";
import { useAuth } from "../../context/AuthContext";
import { toast } from "react-toastify";

export default function Login() {
  const { login } = useAuth();
  const nav = useNavigate();

  const [form, setForm] = useState({ username: "", password: "" });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    try {
      const token = await loginApi(form.username, form.password);
      const payload = decodeJwt(token);
      login(token);

      toast.success("Logged in successfully");

      switch (payload.role) {
        case "ADMIN":
          nav("/dashboard/admin");
          break;
        case "CUSTOMER":
          nav("/dashboard/customer");
          break;
        case "CHEF":
          nav("/dashboard/chef");
          break;
        case "WAITER":
          nav("/dashboard/waiter");
          break;
        default:
          nav("/");
      }
    } catch (e) {
      toast.error(e?.response?.data || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid place-items-center" style={{ maxWidth: 600, margin: "3rem auto" }}>
      <div className="card" style={{ width: "170%", padding: "2rem" }}>
        <h2 className="section-title" style={{ textAlign: "center", marginBottom: 20 }}>
          Login to JavasBite
        </h2>
        <form onSubmit={handleSubmit}>
          <label>Username</label>
          <input
            className="input"
            value={form.username}
            onChange={(e) => setForm({ ...form, username: e.target.value })}
            placeholder="Enter your username"
            required
            autoComplete="username"
          />

          <label>Password</label>
          <input
            type="password"
            className="input"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            placeholder="Enter your password"
            required
            autoComplete="current-password"
          />

          <div className="actions" style={{ marginTop: 20 }}>
            <button className="btn" type="submit" disabled={loading} style={{ width: "100%" }}>
              {loading ? "Please wait..." : "Login"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}