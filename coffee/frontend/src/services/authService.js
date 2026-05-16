import axios from "axios";

export const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:8081";

/**
 * Decode a JWT token payload.
 */
export function decodeJwt(token) {
  if (!token) throw new Error("Token is null or undefined");
  try {
    const [, payload] = token.split(".");
    const json = atob(payload.replace(/-/g, "+").replace(/_/g, "/"));
    return JSON.parse(json);
  } catch (e) {
    console.error("Failed to decode JWT:", e);
    throw e;
  }
}

/**
 * FIX: Backend now returns JSON { "token": "eyJ..." } not a plain string.
 * We extract the token string from the response object.
 */
export async function loginApi(username, password) {
  const url = `${API_BASE}/api/users/login?username=${encodeURIComponent(username)}&password=${encodeURIComponent(password)}`;
  const res = await axios.post(url);
  // Backend returns { token: "eyJ..." }
  return res.data.token;
}

/**
 * Register a new user.
 * For CHEF/WAITER roles, accessToken is passed as a query param.
 */
export async function registerApi({ username, password, email, role, accessToken }) {
  const url =
    `${API_BASE}/api/users/register` +
    (accessToken ? `?accessToken=${encodeURIComponent(accessToken)}` : "");
  const body = { username, password, email, role };
  const res = await axios.post(url, body);
  return res.data;
}

/**
 * Admin generates a one-time staff access token.
 */
export async function generateStaffAccessToken(token, role) {
  const res = await axios.post(
    `${API_BASE}/api/users/generateAccessToken?role=${encodeURIComponent(role)}`,
    null,
    { headers: { Authorization: `Bearer ${token}` } }
  );
  return res.data;
}