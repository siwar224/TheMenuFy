// src/services/apiService.js
import axios from 'axios';

const apiService = axios.create({
  baseURL: 'http://localhost:5000', // URL de ton backend Node.js
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  }
});

<<<<<<< Updated upstream
export default apiService;
=======
// Intercepteur pour ajouter automatiquement le token à chaque requête
apiService.interceptors.request.use(
  config => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  error => Promise.reject(error)
);

export default apiService;
>>>>>>> Stashed changes
