import axios from 'axios';

// One configured axios instance used by every service.
const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api' });

// Attach the JWT to every request.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// If the token is rejected, clear it and send the user to the login page.
api.interceptors.response.use(
  (res) => res,
  (error) => {
    const onAuthPage = ['/login', '/register'].includes(window.location.pathname);
    if (error.response?.status === 401 && localStorage.getItem('token') && !onAuthPage) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Turns any axios error into a readable message.
export const getErrorMessage = (error) =>
  error.response?.data?.message ||
  (error.request && !error.response ? 'Cannot reach the server. Is the backend running?' : error.message);

export default api;
