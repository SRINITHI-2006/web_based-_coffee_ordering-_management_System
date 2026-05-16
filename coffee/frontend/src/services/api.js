import axios from "axios";

/**
 * Single unified Axios instance used by ALL services.
 * FIX: Previously there were TWO axios instances (api.js and http.js) causing
 * inconsistency. All services now import from this one file.
 * The JWT interceptor automatically attaches the token from localStorage.
 */
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE || "http://localhost:8081",
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// FIX: Global response error interceptor — logs 401s clearly
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      console.warn("Unauthorized — token may be expired.");
    }
    return Promise.reject(error);
  }
);

export default api;