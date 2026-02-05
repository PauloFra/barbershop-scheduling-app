import { z } from 'zod';

export const createAppointmentSchema = z.object({
  barberId: z.string().min(1, 'Barbeiro é obrigatório.'),
  service: z.string().min(1, 'Serviço é obrigatório.'),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Data deve estar no formato YYYY-MM-DD.'),
  time: z.string().regex(/^\d{2}:\d{2}$/, 'Hora deve estar no formato HH:mm.'),
  notes: z.string().max(500).optional(),
  userId: z.string().optional(),
});

export type CreateAppointmentInput = z.infer<typeof createAppointmentSchema>;

export const createGuestAppointmentSchema = z.object({
  guestName: z.string().min(2, 'Nome é obrigatório (mínimo 2 caracteres).'),
  guestPhone: z.string().min(10, 'Celular inválido.').max(20),
  barberId: z.string().min(1, 'Barbeiro é obrigatório.'),
  service: z.string().min(1, 'Serviço é obrigatório.'),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Data deve estar no formato YYYY-MM-DD.'),
  time: z.string().regex(/^\d{2}:\d{2}$/, 'Hora deve estar no formato HH:mm.'),
  notes: z.string().max(500).optional(),
});

export type CreateGuestAppointmentInput = z.infer<typeof createGuestAppointmentSchema>;
