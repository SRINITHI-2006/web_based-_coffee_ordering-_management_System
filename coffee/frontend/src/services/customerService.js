import api from "./api";

/**
 * FIX: Previously imported from "./http" (a second axios instance).
 * Now uses the unified api.js with the JWT interceptor.
 */

/**
 * Save a new customer profile (first time only).
 * Backend returns 400 if profile already exists — use updateCustomer() for updates.
 */
export const saveCustomer = async (payload) => {
  const { data } = await api.post("/customers/save", payload);
  return data;
};

/**
 * Update an existing customer profile.
 * Uses the new PUT /customers/update endpoint added in the backend fix.
 */
export const updateCustomer = async (payload) => {
  const { data } = await api.put("/customers/update", payload);
  return data;
};

/**
 * Get the currently logged-in customer's profile.
 */
export const getCustomerMe = async () => {
  const { data } = await api.get("/customers/me");
  return data;
};