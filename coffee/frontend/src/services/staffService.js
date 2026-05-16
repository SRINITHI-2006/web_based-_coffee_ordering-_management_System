import api from "./api";

/**
 * Save staff profile for the currently logged-in CHEF or WAITER.
 * The backend forces staff.user = logged-in user, so no userId needed in payload.
 */
export const saveStaff = async (payload) => {
  const { data } = await api.post("/staff/save", payload);
  return data;
};