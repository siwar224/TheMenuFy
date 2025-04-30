// src/services/apiService.js
import axios from 'axios';

const apiService = axios.create({
  baseURL: 'http://localhost:5000', // URL de ton backend Node.js
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  }
});

export default apiService;
