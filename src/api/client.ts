import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';

export const LOGIN_PATH = '/auth/login';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('authToken');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
})

api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    // A 401 from the login request means wrong credentials, not an expired login
    if (error.response?.status === 401 && error.config?.url !== LOGIN_PATH) {
      localStorage.removeItem('authToken');
      window.location.replace('/login?expired');
    }
    const message = error.response?.data?.message || error.message;
    return Promise.reject(new Error(message));
  }
);

export default api;