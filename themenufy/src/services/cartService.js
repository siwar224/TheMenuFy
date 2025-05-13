import apiService from './apiService';

export const addToCart = (cartData) => {
  return apiService.post('/api/orders/cart', cartData);
};

export const getCart = () => {
  return apiService.get('/api/orders/cart');
};

export const updateCartItem = (itemId, updates) => {
  return apiService.put(`/api/orders/cart/items/${itemId}`, updates);
};

export const removeFromCart = (itemId) => {
  return apiService.delete(`/api/orders/cart/items/${itemId}`);
};