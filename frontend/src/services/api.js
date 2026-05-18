import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api/v1',
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});

// Attach token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');

  if (token && token !== 'undefined') {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// Handle responses safely (NO login loop)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const currentPath = window.location.pathname;

    // Only logout if session is truly invalid AND not already on login page
    if (status === 401 && currentPath !== '/login') {
      localStorage.removeItem('token');
      localStorage.removeItem('user');

      window.location.replace('/login');
    }

    return Promise.reject(error);
  }
);

export default api;