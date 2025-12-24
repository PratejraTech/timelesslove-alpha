import axios from 'axios';
import { supabase } from './supabase';
import { handleApiError } from './error-handler';

// Defaults if env vars are missing
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://api.timelesslove.com';
const API_VERSION = import.meta.env.VITE_API_VERSION || 'v1';

const apiClient = axios.create({
  baseURL: `${API_BASE_URL}/api/${API_VERSION}`,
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

// Response interceptor - basic error handling
// We don't need complex refresh logic here because Supabase SDK handles it.
// If the token is expired, supabase.auth.getSession() above should return a refreshed one if possible,
// or null if the user needs to login again.
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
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

    // If we get a 401 from backend despite sending a token, it might mean 
    // the user is genuinely unauthorized or banned.
    // The UI should react to the auth state change.
    return Promise.reject(error);
  }
);

export default apiClient;
