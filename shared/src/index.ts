// Shared types for ReserveMe

export interface User {
  id: number;
  email: string;
  name: string;
  role: 'admin' | 'user';
  createdAt: Date;
}

export interface Hardware {
  id: number;
  name: string;
  description: string;
  category: string;
  status: 'available' | 'reserved' | 'maintenance';
  imageUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Reservation {
  id: number;
  userId: number;
  hardwareId: number;
  startDate: Date;
  endDate: Date;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ReservationWithDetails extends Reservation {
  user: User;
  hardware: Hardware;
}

// API Request/Response types
export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  name: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface CreateHardwareRequest {
  name: string;
  description: string;
  category: string;
  imageUrl?: string;
}

export interface UpdateHardwareRequest extends Partial<CreateHardwareRequest> {
  status?: Hardware['status'];
}

export interface CreateReservationRequest {
  hardwareId: number;
  startDate: string;
  endDate: string;
  notes?: string;
}

export interface UpdateReservationRequest {
  status?: Reservation['status'];
  startDate?: string;
  endDate?: string;
  notes?: string;
}
