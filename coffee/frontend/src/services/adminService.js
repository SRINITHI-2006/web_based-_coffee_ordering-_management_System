import api from "./api";

// ── Menu Categories ──────────────────────────────────────────────────────────

export const getAdminMenuCategories = async () => {
  const { data } = await api.get("/admin/menu/categories");
  return data;
};

export const addMenuCategory = async (category) => {
  const { data } = await api.post("/admin/menu/categories/add", category);
  return data;
};

export const updateMenuCategory = async (id, category) => {
  const { data } = await api.put(`/admin/menu/categories/update/${id}`, category);
  return data;
};

export const softDeleteMenuCategory = async (id) => {
  const { data } = await api.delete(`/admin/menu/categories/delete/${id}`);
  return data;
};

// ── Menu Items ───────────────────────────────────────────────────────────────

export const getAdminMenuItems = async () => {
  const { data } = await api.get("/admin/menu/items");
  return data;
};

export const addMenuItem = async (item) => {
  const { data } = await api.post("/admin/menu/items/add", item);
  return data;
};

export const updateMenuItem = async (id, item) => {
  const { data } = await api.put(`/admin/menu/items/update/${id}`, item);
  return data;
};

export const softDeleteMenuItem = async (id) => {
  const { data } = await api.delete(`/admin/menu/items/delete/${id}`);
  return data;
};

// ── Payments ─────────────────────────────────────────────────────────────────

/**
 * Get all payments (admin only).
 * FIX: Removed manual Authorization header — api interceptor handles it automatically.
 */
export const getAllPayments = async () => {
  const { data } = await api.get("/admin/payments");
  return data;
};

/**
 * Process a refund for a specific payment (admin only).
 * FIX: Removed manual Authorization header — api interceptor handles it.
 */
export const refundPayment = async (paymentId) => {
  const { data } = await api.post(`/payments/refund/${paymentId}`);
  return data;
};