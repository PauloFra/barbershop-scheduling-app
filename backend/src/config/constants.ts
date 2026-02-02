import { ServiceType } from '../types';

export const SERVICE_DURATION_MINUTES: Record<ServiceType, number> = {
  CORTE_E_BARBA: 60,
  BARBA: 30,
  SOBRANCELHA: 15,
};

export const SERVICE_PRICE: Record<ServiceType, number> = {
  CORTE_E_BARBA: 50.0,
  BARBA: 30.0,
  SOBRANCELHA: 15.0,
};

export const SERVICE_LABEL: Record<ServiceType, string> = {
  CORTE_E_BARBA: 'Corte e Barba',
  BARBA: 'Barba',
  SOBRANCELHA: 'Sobrancelha',
};

export const SLOT_INTERVAL_MINUTES = 15;

export const DEFAULT_START_TIME = '08:00';
export const DEFAULT_END_TIME = '19:00';

export const MAX_BOOKING_DAYS_AHEAD = 30;

export const SLOT_LOCK_TTL_SECONDS = 300; // 5 minutes

export const SLOTS_CACHE_TTL_SECONDS = 60; // 1 minute

export const RATE_LIMIT_LOGIN_MAX = 5;
export const RATE_LIMIT_LOGIN_WINDOW_SECONDS = 60;

export const RATE_LIMIT_BOOKING_MAX = 10;
export const RATE_LIMIT_BOOKING_WINDOW_SECONDS = 60;
