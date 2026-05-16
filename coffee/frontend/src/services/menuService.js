import api from "./api";

export const getActiveCategories = async () => {
  const { data } = await api.get("/api/menu/categories/active");
  return data;
};

export const getAllMenuItems = async () => {
  const { data } = await api.get("/api/menu/items");
  return data;
};

export const getItemsByCategory = async (categoryId) => {
  const { data } = await api.get(`/api/menu/items/byCategory/${categoryId}`);
  return data;
};

export const searchMenuItems = async (query) => {
  const { data } = await api.get(`/api/menu/items/search?query=${encodeURIComponent(query)}`);
  return data;
};