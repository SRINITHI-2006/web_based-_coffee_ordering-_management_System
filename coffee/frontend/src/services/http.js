import axios from "axios";

export const BASE = import.meta.env.VITE_API_BASE || "http://localhost:8081";

const http = axios.create({
  baseURL: BASE,
});

// attach JWT automatically
http.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default http;