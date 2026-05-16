import api from "./api";

export const placeDineInOrder = async (orderPayload) => {
  const { data } = await api.post("/orders/dine-in", orderPayload);
  return data;
};

export const getCustomerOrders = async () => {
  const { data } = await api.get("/orders/customer");
  return data;
};

export const cancelOrder = async (orderId) => {
  const { data } = await api.delete(`/orders/cancel/${orderId}`);
  return data;
};

export const getChefOrders = async () => {
  const { data } = await api.get("/staff/chef/orders");
  return data;
};

export const getWaiterOrders = async () => {
  const { data } = await api.get("/staff/waiter/orders");
  return data;
};

export const updateOrderStatus = async (orderId, newStatus) => {
  const { data } = await api.put(
    `/staff/chef/orders/status/${orderId}?newStatus=${encodeURIComponent(newStatus)}`
  );
  return data;
};

export const updateWaiterOrderStatus = async (orderId, newStatus) => {
  const { data } = await api.put(
    `/staff/waiter/orders/status/${orderId}?newStatus=${encodeURIComponent(newStatus)}`
  );
  return data;
};

export const updateOrderEstimatedReadyTime = async (orderId, time) => {
  const { data } = await api.put(
    `/staff/chef/orders/ready-time/${orderId}?estimatedReadyTime=${encodeURIComponent(time)}`
  );
  return data;
};