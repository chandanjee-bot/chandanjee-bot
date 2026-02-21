import axios from 'axios';
import Constants from 'expo-constants';

const BACKEND_URL = Constants.expoConfig?.extra?.EXPO_PUBLIC_BACKEND_URL || process.env.EXPO_PUBLIC_BACKEND_URL;

const api = axios.create({
  baseURL: `${BACKEND_URL}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Auth
export const sendOTP = async (phone: string) => {
  const response = await api.post('/auth/send-otp', { phone });
  return response.data;
};

export const verifyOTP = async (phone: string, otp: string, name?: string, email?: string) => {
  const payload: any = { phone, otp };
  if (name) payload.name = name;
  if (email) payload.email = email;
  
  const response = await api.post('/auth/verify-otp', payload);
  return response.data;
};

// Categories
export const getCategories = async () => {
  const response = await api.get('/categories');
  return response.data;
};

// Products
export const getProducts = async (categoryId?: string, search?: string) => {
  const params: any = {};
  if (categoryId) params.category_id = categoryId;
  if (search) params.search = search;
  const response = await api.get('/products', { params });
  return response.data;
};

export const getProduct = async (productId: string) => {
  const response = await api.get(`/products/${productId}`);
  return response.data;
};

// Addresses
export const getAddresses = async (userId: string) => {
  const response = await api.get(`/addresses/${userId}`);
  return response.data;
};

export const createAddress = async (addressData: any) => {
  const response = await api.post('/addresses', addressData);
  return response.data;
};

export const setDefaultAddress = async (addressId: string, userId: string) => {
  const response = await api.put(`/addresses/${addressId}/set-default?user_id=${userId}`);
  return response.data;
};

// Orders
export const createOrder = async (orderData: any) => {
  const response = await api.post('/orders', orderData);
  return response.data;
};

export const getUserOrders = async (userId: string) => {
  const response = await api.get(`/orders/user/${userId}`);
  return response.data;
};

export const getOrder = async (orderId: string) => {
  const response = await api.get(`/orders/${orderId}`);
  return response.data;
};

// User
export const updateUser = async (userId: string, name?: string, email?: string) => {
  const params: any = {};
  if (name) params.name = name;
  if (email) params.email = email;
  const response = await api.put(`/users/${userId}`, null, { params });
  return response.data;
};

export const getUser = async (userId: string) => {
  const response = await api.get(`/users/${userId}`);
  return response.data;
};

// Seed data
export const seedDatabase = async () => {
  const response = await api.post('/seed-data');
  return response.data;
};

export default api;
