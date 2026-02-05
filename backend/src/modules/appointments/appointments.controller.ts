import { Request, Response } from 'express';
import { createAppointmentSchema, createGuestAppointmentSchema } from './appointments.schema';
import {
  createAppointment,
  createGuestAppointment,
  getMyAppointments,
  getAppointmentsByPhone,
  getAppointmentById,
  cancelAppointment,
} from './appointments.service';
import { AuthRequest } from '../../middleware/auth';

export async function create(req: AuthRequest, res: Response): Promise<void> {
  const input = createAppointmentSchema.parse(req.body);
  const isAdmin = req.user!.role === 'ADMIN';
  const appointment = await createAppointment(input, req.user!.id, isAdmin);
  res.status(201).json(appointment);
}

export async function myAppointments(req: AuthRequest, res: Response): Promise<void> {
  const appointments = await getMyAppointments(req.user!.id);
  res.json(appointments);
}

export async function getOne(req: AuthRequest, res: Response): Promise<void> {
  const isAdmin = req.user!.role === 'ADMIN';
  const appointment = await getAppointmentById(String(req.params.id), req.user!.id, isAdmin);
  res.json(appointment);
}

export async function cancel(req: AuthRequest, res: Response): Promise<void> {
  const isAdmin = req.user!.role === 'ADMIN';
  const appointment = await cancelAppointment(String(req.params.id), req.user!.id, isAdmin);
  res.json(appointment);
}

export async function createGuest(req: Request, res: Response): Promise<void> {
  const input = createGuestAppointmentSchema.parse(req.body);
  const appointment = await createGuestAppointment(input);
  res.status(201).json(appointment);
}

export async function byPhone(req: Request, res: Response): Promise<void> {
  const phone = String(req.query.phone ?? '').trim();
  if (!phone || phone.length < 10) {
    res.status(400).json({ error: 'Celular inválido.' });
    return;
  }
  const appointments = await getAppointmentsByPhone(phone);
  res.json(appointments);
}
