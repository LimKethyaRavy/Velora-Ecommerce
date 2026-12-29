import axios from "axios";

export const api = axios.create({
    baseURL: 'http://127.0.0.1:8000/api',
    headers: {
        Accept: 'application/json',
        "Content-Type": 'application/json',

    }

    
});

api.interceptors.request.use((config) => {

  const isAdminRequest = config.url?.startsWith('/admin');

  const token = isAdminRequest
    ? localStorage.getItem('admin_token')
    : (
        localStorage.getItem('public_token') ||
        localStorage.getItem('oauth_token') ||
        localStorage.getItem('facebook_auth') ||
        localStorage.getItem('auth_token') ||
        localStorage.getItem('token')
      )

  
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});



