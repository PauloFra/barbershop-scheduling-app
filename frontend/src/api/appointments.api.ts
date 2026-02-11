import { api } from './client';
import { ServiceType } from './barbers.api';

export type AppointmentStatus = 'PENDING' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED' | 'NO_SHOW';

export interface Appointment {
  id: string;
  service: ServiceType;
  startsAt: string;
  endsAt: string;
  status: AppointmentStatus;
  notes?: string;
  cancelledAt?: string;
  createdAt: string;
  guestName?: string;
  guestPhone?: string;
  barber: {
    id: string;
    name: string;
    avatarUrl?: string;
  };
  user?: {
    id: string;
    name: string;
    email: string;
    phone?: string;
  };
}

export interface CreateAppointmentData {
  barberId: string;
  service: ServiceType;
  date: string;
  time: string;
  notes?: string;
  userId?: string;
}

export interface CreateGuestAppointmentData {
  guestName: string;
  guestPhone: string;
  barberId: string;
  service: string;
  date: string;
  time: string;
  notes?: string;
}

export async function createAppointment(data: CreateAppointmentData): Promise<Appointment> {
  const res = await api.post('/appointments', data);
  return res.data;
}

export async function createGuestAppointment(data: CreateGuestAppointmentData): Promise<Appointment> {
  const res = await api.post('/appointments/guest', data);
  return res.data;
}

export async function getAppointmentsByPhone(phone: string): Promise<Appointment[]> {
  const res = await api.get('/appointments/by-phone', { params: { phone } });
  return res.data;
}

export async function getMyAppointments(): Promise<Appointment[]> {
  const res = await api.get('/appointments/my');
  return res.data;
}

export async function getAppointment(id: string): Promise<Appointment> {
  const res = await api.get(`/appointments/${id}`);
  return res.data;
}

export async function cancelAppointment(id: string): Promise<Appointment> {
  const res = await api.patch(`/appointments/${id}/cancel`);
  return res.data;
}

// Admin
export async function adminGetAppointments(params?: {
  date?: string;
  barberId?: string;
  status?: AppointmentStatus;
}): Promise<Appointment[]> {
  const res = await api.get('/admin/appointments', { params });
  return res.data;
}

export async function adminUpdateStatus(id: string, status: AppointmentStatus): Promise<Appointment> {
  const res = await api.patch(`/admin/appointments/${id}/status`, { status });
  return res.data;
}
