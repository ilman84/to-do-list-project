import axios from 'axios';

// Axios instance
export const api = axios.create({
  baseURL: (import.meta as any).env?.VITE_API_URL || 'http://localhost:8080',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Debug interceptors to trace requests and errors
api.interceptors.request.use((config) => {
  const apiKey = (import.meta as any).env?.VITE_API_KEY;
  if (apiKey) {
    config.headers = config.headers ?? {};
    (config.headers as Record<string, string>)['api-key'] = apiKey;
  }
  const method = (config.method || 'get').toUpperCase();
  const url = `${config.baseURL || ''}${config.url || ''}`;
  console.log(`[API] ${method} →`, url);
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const url = `${error?.config?.baseURL || ''}${error?.config?.url || ''}`;
    console.error(
      `[API ERROR] ${status} at`,
      url,
      '\
',
      error?.response?.data || error?.message
    );
    return Promise.reject(error);
  }
);

// API endpoints based on Swagger documentation
export const API_ENDPOINTS = {
  // Todos endpoints - berdasarkan Swagger API
  TODOS: '/todos', // GET - paginated list of todos
  CREATE_TODO: '/todos', // POST - untuk create todo baru
  TODO_BY_ID: (id: string) => `/todos/${id}`, // PUT/DELETE - untuk update/delete specific todo

  // Add more endpoints as needed based on your Swagger API
  // USERS: '/users',
  // CATEGORIES: '/categories',
} as const;
