import axios from 'axios';

let onUnauthorizedCallback = null;

/**
 * Register a callback invoked whenever the API responds with HTTP 401.
 * Used by AuthContext to clear client session state cleanly.
 */
export const setUnauthorizedHandler = (callback) => {
  onUnauthorizedCallback = callback;
};

const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_URL ||
    (import.meta.env.PROD ? '/api' : 'http://localhost:5000/api'),
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor: attach custom header to flag AJAX requests
api.interceptors.request.use(
  (config) => {
    config.headers['X-Requested-With'] = 'XMLHttpRequest';
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: handle 401s and normalize error messages
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    if (status === 401 && typeof onUnauthorizedCallback === 'function') {
      onUnauthorizedCallback();
    }

    const normalizedMessage =
      error.response?.data?.message ||
      error.message ||
      'An unexpected network error occurred.';

    const normalizedError = new Error(normalizedMessage);
    normalizedError.status = status;
    normalizedError.originalError = error;

    return Promise.reject(normalizedError);
  }
);

export default api;
