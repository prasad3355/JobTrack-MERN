import axios from 'axios';

const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api/jobs';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const getApiErrorMessage = (
  error,
  fallback = 'Something went wrong. Please try again.'
) => {
  if (!error) return fallback;
  if (typeof error === 'string') return error;

  const data = error.response?.data;
  if (data?.message) return data.message;
  if (Array.isArray(data?.errors) && data.errors.length > 0) {
    return data.errors.join(', ');
  }

  if (error.code === 'ECONNABORTED') {
    return 'Request timed out. Please check if the backend server is running.';
  }

  if (error.request && !error.response) {
    return 'Unable to reach the server. Please verify the backend is running on port 5000.';
  }

  return error.message || fallback;
};

api.interceptors.response.use(
  (response) => response,
  (error) => {
    error.userMessage = getApiErrorMessage(error);
    return Promise.reject(error);
  }
);

export const getJobs = (params = {}) => api.get('/', { params });
export const getStats = () => api.get('/stats');
export const getJobById = (id) => api.get(`/${id}`);
export const createJob = (data) => api.post('/', data);
export const updateJob = (id, data) => api.put(`/${id}`, data);
export const deleteJob = (id) => api.delete(`/${id}`);
