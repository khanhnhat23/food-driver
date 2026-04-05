import axios from "axios";

const API = axios.create({ baseURL: "http://localhost:5000/api/user" });

API.interceptors.request.use((config) => {
  const token = localStorage.getItem("accessToken");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Profile
export const getUserProfile = () => API.get("/profile");
export const updateUserProfile = (data) => API.put("/profile", data);

// Restaurants
export const getRestaurants = () => API.get("/restaurants");
export const getRestaurant = (id) => API.get(`/restaurants/${id}`);

// Menu Items
export const getMenuItems = (restaurantId) => API.get(`/restaurants/${restaurantId}/menu`);

// Orders
export const getOrders = () => API.get("/orders");
export const getOrder = (id) => API.get(`/orders/${id}`);
export const createOrder = (data) => API.post("/orders", data);

// Vouchers
export const getAvailableVouchers = () => API.get("/vouchers");
export const validateVoucher = (code, order_total) => API.post("/vouchers/validate", { code, order_total });
