import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Attach DRF Auth Token to every request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('auth_token');
    if (token) {
      config.headers.Authorization = `Token ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Helper to extract the first readable error message from Django ModelForm / DRF errors
export function getApiErrorMessage(err, fallback = 'Something went wrong. Please try again.') {
  const data = err?.response?.data;
  if (!data) return fallback;
  if (typeof data === 'string') return data;
  if (data.error) return data.error;
  if (data.detail) return data.detail;
  if (typeof data === 'object') {
    const firstKey = Object.keys(data)[0];
    const value = data[firstKey];
    const msg = Array.isArray(value) ? value[0] : value;
    return firstKey === '__all__' ? String(msg) : `${firstKey}: ${msg}`;
  }
  return fallback;
}

export const authApi = {
  login: (data) => api.post('/auth/login/', data),
  logout: () => api.post('/auth/logout/'),
  register: (data) => api.post('/auth/register/', data),
  getProfile: () => api.get('/auth/profile/'),
  updateProfile: (data) => api.patch('/auth/profile/', data),
};

export const doctorApi = {
  getSpecialties: () => api.get('/specialties/'),
  getDoctors: (params) => api.get('/doctors/', { params }),
  getDoctor: (id) => api.get(`/doctors/${id}/`),
  getSlots: (doctorId, date) => api.get(`/doctors/${doctorId}/slots/`, { params: { date } }),
  getMyProfile: () => api.get('/doctor/profile/'),
  updateMyProfile: (data) => api.patch('/doctor/profile/', data),
  getAvailabilities: () => api.get('/doctor/availabilities/'),
  addAvailability: (data) => api.post('/doctor/availabilities/', data),
  deleteAvailability: (id) => api.delete('/doctor/availabilities/', { params: { id } }),
  getStats: () => api.get('/doctor/stats/'),
  getMyPatients: (search) => api.get('/doctor/patients/', { params: search ? { search } : {} }),
};

export const appointmentApi = {
  list: () => api.get('/appointments/'),
  book: (data) => api.post('/appointments/', data),
  cancel: (id, reason) =>
    api.patch(`/appointments/${id}/`, { action: 'cancel', cancellation_reason: reason }),
  complete: (id, data) =>
    api.patch(`/appointments/${id}/`, { action: 'complete', ...data }),
};

export const adminApi = {
  getStats: () => api.get('/admin/stats/'),
  approveDoctor: (doctorId, action) =>
    api.post(`/admin/doctors/${doctorId}/action/`, { action }),
};

export default api;
