import api from "./api";
import axios from "axios";
import { API_BASE } from "./authService";

function authHeaders(token) {
  return { Authorization: `Bearer ${token}` };
}

// Admin-only — uses token explicitly (called from AdminDashboard with user.token)
export async function addTable(token, payload) {
  const res = await axios.post(`${API_BASE}/admin/tables/add`, payload, {
    headers: authHeaders(token),
  });
  return res.data;
}

export async function updateTable(token, id, payload) {
  const res = await axios.put(`${API_BASE}/admin/tables/update/${id}`, payload, {
    headers: authHeaders(token),
  });
  return res.data;
}

export async function getAllTables(token) {
  const res = await axios.get(`${API_BASE}/admin/tables`, {
    headers: authHeaders(token),
  });
  return res.data;
}

export async function getTableById(token, id) {
  const res = await axios.get(`${API_BASE}/admin/tables/${id}`, {
    headers: authHeaders(token),
  });
  return res.data;
}

// Public — no auth needed
export async function getAllPublicTables() {
  const { data } = await api.get("/api/tables/all");
  return data;
}