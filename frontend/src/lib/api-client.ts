import axios from 'axios';
import { supabase } from './supabase';
import { handleApiError } from './error-handler';

// Defaults if env vars are missing
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://api.timelesslove.com';
const API_VERSION = import.meta.env.VITE_API_VERSION || 'v1';

// ⚠️ UPDATED: Using adapter layer endpoints at /adaptor/v1/* instead of /api/v1/*
const apiClient = axios.create({
  baseURL: `${API_BASE_URL}/adaptor/${API_VERSION}`,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - automatically injects the Supabase access token
apiClient.interceptors.request.use(async (config) => {
  // Direct-to-Supabase (Green Path) handles its own auth via the SDK.
  // This interceptor is for Proxied-to-Python (Orange Path) requests.
  
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  
  return config;
}, (error) => {
    // Handle request setup errors
    console.error('API Request Setup Error:', error);
    return Promise.reject(error);
});

// Token refresh state
let isRefreshing = false;
let failedQueue: Array<{
  resolve: (token: string) => void;
  reject: (error: any) => void;
}> = [];

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach(prom => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token!);
    }
  });
  failedQueue = [];
};

// Response interceptor - handles token refresh on 401
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Log detailed error information
    const errorMessage = handleApiError(error);

    console.error('API Response Error:', {
        message: errorMessage,
        status: error.response?.status,
        url: error.config?.url,
        method: error.config?.method,
        data: error.response?.data
    });

    // Attach the user-friendly message to the error object for UI consumption
    error.userMessage = errorMessage;

    // Handle 401 errors with automatic token refresh
    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        // Queue request while refresh in progress
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then(token => {
          originalRequest.headers.Authorization = `Bearer ${token}`;
          return apiClient(originalRequest);
        }).catch(err => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        // Attempt to refresh the session
        const { data, error: refreshError } = await supabase.auth.refreshSession();

        if (refreshError || !data.session) {
          throw new Error('Failed to refresh session');
        }

        const newToken = data.session.access_token;

        // Process queued requests with new token
        processQueue(null, newToken);

        // Retry original request with new token
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return apiClient(originalRequest);
      } catch (refreshError) {
        // Refresh failed - sign out user
        processQueue(refreshError, null);
        await supabase.auth.signOut();

        // Redirect to login page
        if (typeof window !== 'undefined') {
          window.location.href = '/login';
        }

        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

export default apiClient;
