import { parse, addMinutes, parseISO } from 'date-fns';
import { prisma } from '../../config/prisma';
import { acquireSlotLock, releaseSlotLock, invalidateSlotsCache } from './slots.service';
import { CreateAppointmentInput, CreateGuestAppointmentInput } from './appointments.schema';

export async function createAppointment(input: CreateAppointmentInput, requestingUserId: string, isAdmin: boolean) {
  const targetUserId = isAdmin && input.userId ? input.userId : requestingUserId;

  // Look up service from DB
  const service = await prisma.service.findUnique({ where: { key: input.service, isActive: true } });
  if (!service) throw new Error('Serviço não encontrado ou inativo.');

  // Parse datetime
  const baseDate = parseISO(input.date);
  const startsAt = parse(input.time, 'HH:mm', baseDate);
  const endsAt = addMinutes(startsAt, service.durationMinutes);

  // Verify barber is active
  const barber = await prisma.barber.findUnique({
    where: { id: input.barberId, isActive: true },
  });
  if (!barber) throw new Error('Barbeiro não encontrado ou inativo.');

  // Try to acquire Redis slot lock
  const locked = await acquireSlotLock(input.barberId, input.date, input.time, service.durationMinutes, targetUserId);
  if (!locked) {
    throw new Error('Horário não disponível. Tente outro horário.');
  }

  try {
    // DB-level overlap check (safety net)
    const overlap = await prisma.appointment.count({
      where: {
        barberId: input.barberId,
        status: { in: ['PENDING', 'CONFIRMED'] },
        AND: [
          { startsAt: { lt: endsAt } },
          { endsAt: { gt: startsAt } },
        ],
      },
    });

    if (overlap > 0) {
      throw new Error('Horário não disponível. Tente outro horário.');
    }

    // Create appointment
    const appointment = await prisma.appointment.create({
      data: {
        userId: targetUserId,
        barberId: input.barberId,
        service: input.service,
        startsAt,
        endsAt,
        notes: input.notes,
        status: 'PENDING',
      },
      include: {
        barber: { select: { id: true, name: true, avatarUrl: true } },
        user: { select: { id: true, name: true, email: true, phone: true } },
      },
    });

    // Invalidate slots cache
    await invalidateSlotsCache(input.barberId, input.date);

    return appointment;
  } catch (err) {
    // Release lock on failure
    await releaseSlotLock(input.barberId, input.date, input.time, service.durationMinutes);
    throw err;
  }
}

export async function createGuestAppointment(input: CreateGuestAppointmentInput) {
  // Normalize phone (digits only for lock key)
  const phoneKey = input.guestPhone.replace(/\D/g, '');

  // Look up service from DB
  const service = await prisma.service.findUnique({ where: { key: input.service, isActive: true } });
  if (!service) throw new Error('Serviço não encontrado ou inativo.');

  // Parse datetime
  const baseDate = parseISO(input.date);
  const startsAt = parse(input.time, 'HH:mm', baseDate);
  const endsAt = addMinutes(startsAt, service.durationMinutes);

  // Verify barber is active
  const barber = await prisma.barber.findUnique({
    where: { id: input.barberId, isActive: true },
  });
  if (!barber) throw new Error('Barbeiro não encontrado ou inativo.');

  // Try to acquire Redis slot lock using phone as identifier
  const locked = await acquireSlotLock(input.barberId, input.date, input.time, service.durationMinutes, `guest:${phoneKey}`);
  if (!locked) {
    throw new Error('Horário não disponível. Tente outro horário.');
  }

  try {
    // DB-level overlap check (safety net)
    const overlap = await prisma.appointment.count({
      where: {
        barberId: input.barberId,
        status: { in: ['PENDING', 'CONFIRMED'] },
        AND: [
          { startsAt: { lt: endsAt } },
          { endsAt: { gt: startsAt } },
        ],
      },
    });

    if (overlap > 0) {
      throw new Error('Horário não disponível. Tente outro horário.');
    }

    // Create guest appointment (no userId)
    const appointment = await prisma.appointment.create({
      data: {
        guestName: input.guestName.trim(),
        guestPhone: input.guestPhone.trim(),
        barberId: input.barberId,
        service: input.service,
        startsAt,
        endsAt,
        notes: input.notes,
        status: 'PENDING',
      },
      include: {
        barber: { select: { id: true, name: true, avatarUrl: true } },
      },
    });

    // Invalidate slots cache
    await invalidateSlotsCache(input.barberId, input.date);

    return appointment;
  } catch (err) {
    // Release lock on failure
    await releaseSlotLock(input.barberId, input.date, input.time, service.durationMinutes);
    throw err;
  }
}

export async function getAppointmentsByPhone(phone: string) {
  return prisma.appointment.findMany({
    where: { guestPhone: phone },
    include: {
      barber: { select: { id: true, name: true, avatarUrl: true } },
    },
    orderBy: { startsAt: 'desc' },
  });
}

export async function getMyAppointments(userId: string) {
  return prisma.appointment.findMany({
    where: { userId },
    include: {
      barber: { select: { id: true, name: true, avatarUrl: true } },
    },
    orderBy: { startsAt: 'desc' },
  });
}

export async function getAppointmentById(id: string, userId: string, isAdmin: boolean) {
  const appointment = await prisma.appointment.findUnique({
    where: { id },
    include: {
      barber: { select: { id: true, name: true, avatarUrl: true } },
      user: { select: { id: true, name: true, email: true, phone: true } },
    },
  });

  if (!appointment) throw new Error('Agendamento não encontrado.');
  if (!isAdmin && appointment.userId !== userId) throw new Error('Acesso negado.');

  return appointment;
}

export async function cancelAppointment(id: string, userId: string, isAdmin: boolean) {
  const appointment = await prisma.appointment.findUnique({ where: { id } });
  if (!appointment) throw new Error('Agendamento não encontrado.');
  if (!isAdmin && appointment.userId !== userId) throw new Error('Acesso negado.');

  if (!['PENDING', 'CONFIRMED'].includes(appointment.status)) {
    throw new Error('Agendamento não pode ser cancelado.');
  }

  const updated = await prisma.appointment.update({
    where: { id },
    data: {
      status: 'CANCELLED',
      cancelledBy: isAdmin ? 'ADMIN' : userId,
      cancelledAt: new Date(),
    },
    include: {
      barber: { select: { id: true, name: true, avatarUrl: true } },
      user: { select: { id: true, name: true, email: true } },
    },
  });

  // Invalidate cache for that date
  const dateStr = appointment.startsAt.toISOString().slice(0, 10);
  await invalidateSlotsCache(appointment.barberId, dateStr);

  return updated;
}
