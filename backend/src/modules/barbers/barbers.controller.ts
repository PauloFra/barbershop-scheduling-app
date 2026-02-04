import { Request, Response } from 'express';
import { z } from 'zod';
import { listBarbers, getBarberSlots } from './barbers.service';

const slotsQuerySchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Data deve estar no formato YYYY-MM-DD.'),
  service: z.string().min(1, 'Serviço é obrigatório.'),
});

export async function getBarbers(_req: Request, res: Response): Promise<void> {
  const barbers = await listBarbers();
  res.json(barbers);
}

export async function getSlots(req: Request, res: Response): Promise<void> {
  const id = String(req.params.id);
  const query = slotsQuerySchema.parse(req.query);
  const slots = await getBarberSlots(id, query.date, query.service);
  res.json(slots);
}
