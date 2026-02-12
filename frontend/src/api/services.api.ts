import { api } from './client';

export interface Service {
  id: string;
  key: string;
  name: string;
  description?: string;
  durationMinutes: number;
  price: number;
  isActive?: boolean;
}

// Public
export async function getServices(): Promise<Service[]> {
  const res = await api.get('/services');
  return res.data;
}

// Admin
export async function adminGetServices(): Promise<Service[]> {
  const res = await api.get('/admin/services');
  return res.data;
}

export async function adminCreateService(data: {
  key: string;
  name: string;
  description?: string;
  durationMinutes: number;
  price: number;
}): Promise<Service> {
  const res = await api.post('/admin/services', data);
  return res.data;
}

export async function adminUpdateService(
  id: string,
  data: {
    name?: string;
    description?: string;
    durationMinutes?: number;
    price?: number;
    isActive?: boolean;
  }
): Promise<Service> {
  const res = await api.patch(`/admin/services/${id}`, data);
  return res.data;
}
