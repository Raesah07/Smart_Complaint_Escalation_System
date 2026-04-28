import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const TOKEN_KEY = 'smart_complaints_token';

const api = axios.create({
  baseURL: API_BASE_URL,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export const getAssetUrl = (assetPath) => {
  if (!assetPath) {
    return '';
  }

  if (assetPath.startsWith('http')) {
    return assetPath;
  }

  const baseRoot = API_BASE_URL.replace(/\/api\/?$/, '');
  return `${baseRoot}${assetPath.startsWith('/') ? assetPath : `/${assetPath}`}`;
};

export const TOKEN_STORAGE_KEY = TOKEN_KEY;
export default api;

