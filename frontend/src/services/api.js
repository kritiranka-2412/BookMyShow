import axios from 'axios';

// Dev: Vite proxy (vite.config.js) sends /api to localhost:8080.
// Prod: set VITE_API_URL (e.g. https://my-backend.onrender.com) in the host's env.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ? `${import.meta.env.VITE_API_URL}/api` : '/api',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('bms_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const AUTH = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  me: () => api.get('/auth/me'),
  updateMe: (data) => api.put('/auth/me', data),
};

export const MOVIES = {
  all: (params) => api.get('/movies', { params }),
  nowShowing: () => api.get('/movies/now-showing'),
  trending: () => api.get('/movies/trending'),
  upcoming: () => api.get('/movies/upcoming'),
  detail: (id) => api.get(`/movies/${id}`),
  create: (data) => api.post('/movies', data),
  update: (id, data) => api.put(`/movies/${id}`, data),
  remove: (id) => api.delete(`/movies/${id}`),
};

export const THEATRES = {
  all: () => api.get('/theatres'),
  byCity: (city) => api.get(`/theatres/city/${city}`),
  cities: () => api.get('/cities'),
  screens: (id) => api.get(`/theatres/${id}/screens`),
};

export const SHOWS = {
  byMovie: (movieId, city) => api.get(`/shows/movie/${movieId}`, { params: { city } }),
  seats: (showId) => api.get(`/shows/${showId}/seats`),
};

export const BOOKINGS = {
  create: (showId, showSeatIds) => api.post('/bookings', { showId, showSeatIds }),
  my: () => api.get('/bookings/my'),
  get: (id) => api.get(`/bookings/${id}`),
  cancel: (id) => api.put(`/bookings/${id}/cancel`),
};

export const PAYMENTS = {
  process: (data) => api.post('/payments/process', data),
  get: (id) => api.get(`/payments/${id}`),
  byBooking: (bookingId) => api.get(`/payments/booking/${bookingId}`),
};

export const EVENTS = {
  all: (params) => api.get('/events', { params }),
  create: (data) => api.post('/events', data),
  remove: (id) => api.delete(`/events/${id}`),
};

export const REVIEWS = {
  byMovie: (movieId) => api.get(`/reviews/movie/${movieId}`),
  create: (movieId, data) => api.post(`/reviews/movie/${movieId}`, data),
};

export const ADMIN = {
  dashboard: () => api.get('/admin/dashboard'),
  bookings: () => api.get('/admin/bookings'),
  cancelBooking: (id) => api.put(`/admin/bookings/${id}/cancel`),
  shows: () => api.get('/admin/shows'),
  createShow: (data) => api.post('/admin/shows', data),
  updateShow: (id, data) => api.put(`/admin/shows/${id}`, data),
  deleteShow: (id) => api.delete(`/admin/shows/${id}`),
  createTheatre: (data) => api.post('/admin/theatres', data),
  updateTheatre: (id, data) => api.put(`/admin/theatres/${id}`, data),
  deleteTheatre: (id) => api.delete(`/admin/theatres/${id}`),
};

export const GENRES = () => api.get('/genres');

export default api;
