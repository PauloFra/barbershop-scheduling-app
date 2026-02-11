import { create } from 'zustand';
import type { Barber } from '../api/barbers.api';
import type { Service } from '../api/services.api';

export interface BookingState {
  step: number;
  barber: Barber | null;
  service: Service | null;
  date: string | null;
  time: string | null;
  guestName: string;
  guestPhone: string;

  setStep: (step: number) => void;
  setBarber: (barber: Barber) => void;
  setService: (service: Service) => void;
  setDate: (date: string) => void;
  setTime: (time: string) => void;
  setGuestName: (name: string) => void;
  setGuestPhone: (phone: string) => void;
  reset: () => void;
  nextStep: () => void;
  prevStep: () => void;
}

export const useBookingStore = create<BookingState>((set, get) => ({
  step: 1,
  barber: null,
  service: null,
  date: null,
  time: null,
  guestName: '',
  guestPhone: '',

  setStep: (step) => set({ step }),
  setBarber: (barber) => set({ barber, service: null, date: null, time: null }),
  setService: (service) => set({ service, date: null, time: null }),
  setDate: (date) => set({ date, time: null }),
  setTime: (time) => set({ time }),
  setGuestName: (guestName) => set({ guestName }),
  setGuestPhone: (guestPhone) => set({ guestPhone }),
  reset: () => set({ step: 1, barber: null, service: null, date: null, time: null, guestName: '', guestPhone: '' }),
  nextStep: () => set({ step: Math.min(get().step + 1, 4) }),
  prevStep: () => set({ step: Math.max(get().step - 1, 1) }),
}));
