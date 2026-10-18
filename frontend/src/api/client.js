import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor: attach JWT access token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: handle automatic token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      const refreshToken = localStorage.getItem('refresh_token');

      if (refreshToken) {
        try {
          const res = await axios.post('/api/auth/refresh/', { refresh: refreshToken });
          const newAccess = res.data.access;
          localStorage.setItem('access_token', newAccess);
          api.defaults.headers.common['Authorization'] = `Bearer ${newAccess}`;
          originalRequest.headers['Authorization'] = `Bearer ${newAccess}`;
          return api(originalRequest);
        } catch (refreshErr) {
          localStorage.removeItem('access_token');
          localStorage.removeItem('refresh_token');
          localStorage.removeItem('user');
          window.location.href = '/login';
        }
      } else {
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        localStorage.removeItem('user');
      }
    }
    return Promise.reject(error);
  }
);

export const authApi = {
  login: (data) => api.post('/auth/login/', data),
  register: (data) => api.post('/auth/register/', data),
  getProfile: () => api.get('/auth/profile/'),
  updateProfile: (data) => api.patch('/auth/profile/', data),
  changePassword: (data) => api.post('/auth/change-password/', data),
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
};

export const appointmentApi = {
  list: (params) => api.get('/appointments/', { params }),
  getDetail: (id) => api.get(`/appointments/${id}/`),
  book: (data) => api.post('/appointments/', data),
  cancel: (id, reason) => api.patch(`/appointments/${id}/`, { action: 'cancel', cancellation_reason: reason }),
  complete: (id, data) => api.patch(`/appointments/${id}/`, { action: 'complete', ...data }),
  getGoogleCalendarUrl: (id) => api.get(`/appointments/${id}/calendar/google/`),
  downloadIcsUrl: (id) => `/api/appointments/${id}/calendar/ics/`,
};

export const waitlistApi = {
  list: () => api.get('/waitlist/'),
  join: (data) => api.post('/waitlist/', data),
};

export const reviewApi = {
  create: (data) => api.post('/reviews/', data),
};

export const aiApi = {
  checkSymptoms: (symptoms) => api.post('/ai-symptom-check/', { symptoms }),
};

export const adminApi = {
  getStats: () => api.get('/admin/stats/'),
  approveDoctor: (doctorId, action) => api.post(`/admin/doctors/${doctorId}/action/`, { action }),
  getAuditLogs: () => api.get('/admin/audit-logs/'),
  triggerReminders: () => api.post('/admin/trigger-reminders/'),
};

export default api;
