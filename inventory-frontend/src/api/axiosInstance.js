import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuthStore } from '../stores/authStore.js';

export class ApiError extends Error {
  constructor(message, statusCode, fieldErrors) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.fieldErrors = fieldErrors || null;
  }
}

const baseURL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

export const axiosInstance = axios.create({
  baseURL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 30000,
});

let onUnauthorized = null;
export function setUnauthorizedHandler(fn) {
  onUnauthorized = fn;
}

// Request interceptor: attach bearer token
axiosInstance.interceptors.request.use((config) => {
  const token = useAuthStore.getState()?.token;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor: unwrap envelope + normalize errors
axiosInstance.interceptors.response.use(
  (response) => response.data,
  (error) => {
    let apiError;
    if (error.response) {
      const status = error.response.status;
      const body = error.response.data || {};
      const message = body.message || 'Request failed';
      const fieldErrors = body.error || null;
      apiError = new ApiError(message, status, fieldErrors);

      if (status === 401) {
        if (!axiosInstance._handling401) {
          axiosInstance._handling401 = true;
          useAuthStore.getState()?.clear?.();
          if (onUnauthorized) onUnauthorized();
          toast.error('Your session has expired. Please sign in again.');
          setTimeout(() => {
            axiosInstance._handling401 = false;
          }, 1000);
        }
      }
    } else if (error.request) {
      apiError = new ApiError('Network error. Please check your connection.', 0, null);
    } else {
      apiError = new ApiError(error.message || 'Unknown error', 0, null);
    }
    return Promise.reject(apiError);
  }
);