import type { Service } from '../api/services.api';

// Emoji fallback map for well-known service keys
const EMOJI_MAP: Record<string, string> = {
  CORTE_E_BARBA: '✂️',
  BARBA: '🪒',
  SOBRANCELHA: '✨',
};

export function getServiceEmoji(key: string): string {
  return EMOJI_MAP[key] ?? '💈';
}

// Helper to find service info by key from a loaded list
export function findService(services: Service[], key: string): Service | undefined {
  return services.find((s) => s.key === key);
}

export const STATUS_LABELS: Record<string, string> = {
  PENDING: 'Aguardando',
  CONFIRMED: 'Confirmado',
  COMPLETED: 'Concluído',
  CANCELLED: 'Cancelado',
  NO_SHOW: 'Não compareceu',
};

export const STATUS_COLORS: Record<string, string> = {
  PENDING: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
  CONFIRMED: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  COMPLETED: 'bg-green-500/20 text-green-400 border-green-500/30',
  CANCELLED: 'bg-red-500/20 text-red-400 border-red-500/30',
  NO_SHOW: 'bg-gray-500/20 text-gray-400 border-gray-500/30',
};
