import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5000/api/jobs',
});

export const getJobs = (params = {}) => api.get('/', { params });
export const createJob = (data) => api.post('/', data);
export const updateJob = (id, data) => api.put(`/${id}`, data);
export const deleteJob = (id) => api.delete(`/${id}`);
