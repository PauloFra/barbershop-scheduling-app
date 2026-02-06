import { Request, Response } from 'express';
import { z } from 'zod';
import { AppointmentStatus } from '../../types';
import {
  getAllAppointments,
  updateAppointmentStatus,
  adminListBarbers,
  adminCreateBarber,
  adminUpdateBarber,
  adminDeleteBarber,
  adminListServices,
  adminCreateService,
  adminUpdateService,
} from './admin.service';

const STATUS_VALUES = ['PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED', 'NO_SHOW'] as const;

const appointmentsFilterSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  barberId: z.string().optional(),
  status: z.enum(STATUS_VALUES).optional(),
});

const updateStatusSchema = z.object({
  status: z.enum(STATUS_VALUES),
});

const createBarberSchema = z.object({
  name: z.string().min(2),
  bio: z.string().optional(),
  avatarUrl: z.string().url().optional(),
});

const updateBarberSchema = z.object({
  name: z.string().min(2).optional(),
  bio: z.string().optional(),
  avatarUrl: z.string().optional(),
  isActive: z.boolean().optional(),
  schedules: z
    .array(
      z.object({
        dayOfWeek: z.number().int().min(0).max(6),
        startTime: z.string().regex(/^\d{2}:\d{2}$/),
        endTime: z.string().regex(/^\d{2}:\d{2}$/),
        isWorking: z.boolean(),
      })
    )
    .optional(),
});

export async function listAppointments(req: Request, res: Response): Promise<void> {
  const filters = appointmentsFilterSchema.parse(req.query);
  const appointments = await getAllAppointments(filters);
  res.json(appointments);
}

export async function changeStatus(req: Request, res: Response): Promise<void> {
  const { status } = updateStatusSchema.parse(req.body);
  const appointment = await updateAppointmentStatus(String(req.params.id), status as AppointmentStatus);
  res.json(appointment);
}

export async function listBarbers(_req: Request, res: Response): Promise<void> {
  const barbers = await adminListBarbers();
  res.json(barbers);
}

export async function createBarber(req: Request, res: Response): Promise<void> {
  const data = createBarberSchema.parse(req.body);
  const barber = await adminCreateBarber(data);
  res.status(201).json(barber);
}

export async function updateBarber(req: Request, res: Response): Promise<void> {
  const data = updateBarberSchema.parse(req.body);
  const barber = await adminUpdateBarber(String(req.params.id), data);
  res.json(barber);
}

export async function deleteBarber(req: Request, res: Response): Promise<void> {
  await adminDeleteBarber(String(req.params.id));
  res.status(204).send();
}

// ── Services ──────────────────────────────────────────────────────────────────

const createServiceSchema = z.object({
  key: z.string().min(1).regex(/^[A-Z0-9_]+$/, 'Chave deve conter apenas letras maiúsculas, números e _'),
  name: z.string().min(2),
  description: z.string().optional(),
  durationMinutes: z.number().int().min(5).max(480),
  price: z.number().min(0),
});

const updateServiceSchema = z.object({
  name: z.string().min(2).optional(),
  description: z.string().optional(),
  durationMinutes: z.number().int().min(5).max(480).optional(),
  price: z.number().min(0).optional(),
  isActive: z.boolean().optional(),
});

export async function listServices(_req: Request, res: Response): Promise<void> {
  const services = await adminListServices();
  res.json(services);
}

export async function createService(req: Request, res: Response): Promise<void> {
  const data = createServiceSchema.parse(req.body);
  const service = await adminCreateService(data);
  res.status(201).json(service);
}

export async function updateService(req: Request, res: Response): Promise<void> {
  const data = updateServiceSchema.parse(req.body);
  const service = await adminUpdateService(String(req.params.id), data);
  res.json(service);
}
