import axios from "axios";

const API = axios.create({ baseURL: "http://localhost:5000/api/admin" });

API.interceptors.request.use((config) => {
  const token = localStorage.getItem("accessToken");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Restaurants
export const getRestaurants = () => API.get("/restaurants");
export const createRestaurant = (data) => API.post("/restaurants", data);
export const updateRestaurant = (id, data) => API.put(`/restaurants/${id}`, data);
export const deleteRestaurant = (id) => API.delete(`/restaurants/${id}`);
export const getRestaurantRevenue = (id, type) => API.get(`/restaurants/${id}/revenue?type=${type}`);

// Menu Items
export const getMenuItems = () => API.get("/menu-items");
export const getMenuItemsByRestaurant = (restaurantId) => API.get(`/menu-items/restaurant/${restaurantId}`);
export const createMenuItem = (data) => API.post("/menu-items", data);
export const updateMenuItem = (id, data) => API.put(`/menu-items/${id}`, data);
export const deleteMenuItem = (id) => API.delete(`/menu-items/${id}`);

// Shippers
export const getShippers = () => API.get("/shippers");
export const createShipper = (data) => API.post("/shippers", data);
export const updateShipper = (id, data) => API.put(`/shippers/${id}`, data);
export const deleteShipper = (id) => API.delete(`/shippers/${id}`);

// Orders
export const getOrders = () => API.get("/orders");
export const getOrder = (id) => API.get(`/orders/${id}`);
export const updateOrderStatus = (id, status) => API.put(`/orders/${id}/status`, { status });
export const assignShipper = (id, shipper_id) => API.put(`/orders/${id}/assign-shipper`, { shipper_id });

// Users
export const getUsers = () => API.get("/users");
export const updateUser = (id, data) => API.put(`/users/${id}`, data);
export const deleteUser = (id) => API.delete(`/users/${id}`);
export const resetUserPassword = (id, password) => API.put(`/users/${id}/reset-password`, { password });

// Vouchers
export const getVouchers = () => API.get("/vouchers");
export const createVoucher = (data) => API.post("/vouchers", data);
export const updateVoucher = (id, data) => API.put(`/vouchers/${id}`, data);
export const deleteVoucher = (id) => API.delete(`/vouchers/${id}`);
