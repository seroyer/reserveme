import axios from 'axios';
import type {
  LoginRequest,
  RegisterRequest,
  AuthResponse,
  User,
  Hardware,
  Reservation,
  ReservationWithDetails,
  CreateHardwareRequest,
  UpdateHardwareRequest,
  CreateReservationRequest,
  UpdateReservationRequest
} from '@reserveme/shared';

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth API
export const authApi = {
  login: (data: LoginRequest) =>
    api.post<AuthResponse>('/auth/login', data).then((res) => res.data),

  register: (data: RegisterRequest) =>
    api.post<AuthResponse>('/auth/register', data).then((res) => res.data)
};

// Hardware API
export const hardwareApi = {
  getAll: (params?: { category?: string; status?: string }) =>
    api.get<Hardware[]>('/hardware', { params }).then((res) => res.data),

  getById: (id: number) =>
    api.get<Hardware>(`/hardware/${id}`).then((res) => res.data),

  create: (data: CreateHardwareRequest) =>
    api.post<Hardware>('/hardware', data).then((res) => res.data),

  update: (id: number, data: UpdateHardwareRequest) =>
    api.put<Hardware>(`/hardware/${id}`, data).then((res) => res.data),

  delete: (id: number) =>
    api.delete(`/hardware/${id}`).then((res) => res.data)
};

// Reservation API
export const reservationApi = {
  getAll: (params?: { userId?: number; hardwareId?: number; status?: string }) =>
    api.get<ReservationWithDetails[]>('/reservations', { params }).then((res) => res.data),

  getById: (id: number) =>
    api.get<ReservationWithDetails>(`/reservations/${id}`).then((res) => res.data),

  create: (data: CreateReservationRequest) =>
    api.post<ReservationWithDetails>('/reservations', data).then((res) => res.data),

  update: (id: number, data: UpdateReservationRequest) =>
    api.put<ReservationWithDetails>(`/reservations/${id}`, data).then((res) => res.data),

  cancel: (id: number) =>
    api.delete(`/reservations/${id}`).then((res) => res.data)
};

export default api;
