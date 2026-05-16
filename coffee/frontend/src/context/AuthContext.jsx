import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { decodeJwt } from "../services/authService";
import { CartProvider } from "./CartContext";
import { connect, disconnect } from "../services/websocketService";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // On app load, restore user from localStorage if token is still valid
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      try {
        const payload = decodeJwt(token);
        if (payload.exp * 1000 > Date.now()) {
          setUser({
            token,
            username: payload.sub,
            role: payload.role,
            email: payload.email || "",
            exp: payload.exp,
          });
          // FIX: Connect WebSocket after restoring session on refresh
          connect();
        } else {
          localStorage.removeItem("token");
        }
      } catch {
        localStorage.removeItem("token");
      }
    }
    setLoading(false);
  }, []);

  // Auto-logout when JWT expires
  useEffect(() => {
    if (!user?.exp) return;
    const ms = user.exp * 1000 - Date.now();
    if (ms <= 0) { logout(); return; }
    const t = setTimeout(() => logout(), ms + 500);
    return () => clearTimeout(t);
  }, [user?.exp]);

  const login = (token) => {
    localStorage.setItem("token", token);
    const payload = decodeJwt(token);
    setUser({
      token,
      username: payload.sub,
      role: payload.role,
      email: payload.email || "",
      exp: payload.exp,
    });
    // FIX: Connect WebSocket AFTER successful login, not at app startup
    connect();
  };

  /**
   * FIX: Original used window.location.href = "/login" causing a full page reload
   * and losing React state. Now we just clear state and let ProtectedRoute
   * redirect to /login via React Router.
   */
  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("cart");
    disconnect(); // FIX: Disconnect WebSocket on logout
    setUser(null);
    // Use window.location only as a fallback to ensure clean redirect
    window.location.href = "/login";
  };

  const value = useMemo(
    () => ({ user, login, logout, loading }),
    [user, loading]
  );

  return (
    <AuthContext.Provider value={value}>
      <CartProvider>{children}</CartProvider>
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);