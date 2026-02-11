import { api } from './client';

export interface BarberSchedule {
  id: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  isWorking: boolean;
}

export interface Barber {
  id: string;
  name: string;
  avatarUrl?: string;
  bio?: string;
  isActive?: boolean;
  barberSchedules?: BarberSchedule[];
}

export interface TimeSlot {
  time: string;
  available: boolean;
}

export type ServiceType = string;

export async function getBarbers(): Promise<Barber[]> {
  const res = await api.get('/barbers');
  return res.data;
}

export async function getBarberSlots(
  barberId: string,
  date: string,
  service: string
): Promise<TimeSlot[]> {
  const res = await api.get(`/barbers/${barberId}/slots`, {
    params: { date, service },
  });
  return res.data;
}

// Admin
export async function adminGetBarbers(): Promise<Barber[]> {
  const res = await api.get('/admin/barbers');
  return res.data;
}

export async function adminCreateBarber(data: {
  name: string;
  bio?: string;
  avatarUrl?: string;
}): Promise<Barber> {
  const res = await api.post('/admin/barbers', data);
  return res.data;
}

export async function adminUpdateBarber(
  id: string,
  data: {
    name?: string;
    bio?: string;
    avatarUrl?: string;
    isActive?: boolean;
    schedules?: Array<{
      dayOfWeek: number;
      startTime: string;
      endTime: string;
      isWorking: boolean;
    }>;
  }
): Promise<Barber> {
  const res = await api.patch(`/admin/barbers/${id}`, data);
  return res.data;
}

export async function adminDeleteBarber(id: string): Promise<void> {
  await api.delete(`/admin/barbers/${id}`);
}
