import { AppointmentStatus } from '../../types';
import { prisma } from '../../config/prisma';

export async function getAllAppointments(filters: {
  date?: string;
  barberId?: string;
  status?: AppointmentStatus;
}) {
  const where: any = {};

  if (filters.date) {
    const start = new Date(`${filters.date}T00:00:00.000Z`);
    const end = new Date(`${filters.date}T23:59:59.999Z`);
    where.startsAt = { gte: start, lte: end };
  }

  if (filters.barberId) {
    where.barberId = filters.barberId;
  }

  if (filters.status) {
    where.status = filters.status;
  }

  return prisma.appointment.findMany({
    where,
    include: {
      barber: { select: { id: true, name: true, avatarUrl: true } },
      user: { select: { id: true, name: true, email: true, phone: true } },
    },
    orderBy: { startsAt: 'asc' },
  });
}

export async function updateAppointmentStatus(id: string, status: AppointmentStatus) {
  const appointment = await prisma.appointment.findUnique({ where: { id } });
  if (!appointment) throw new Error('Agendamento não encontrado.');

  return prisma.appointment.update({
    where: { id },
    data: {
      status,
      ...(status === 'CANCELLED'
        ? { cancelledBy: 'ADMIN', cancelledAt: new Date() }
        : {}),
    },
    include: {
      barber: { select: { id: true, name: true } },
      user: { select: { id: true, name: true, email: true } },
    },
  });
}

export async function adminListBarbers() {
  return prisma.barber.findMany({
    include: {
      barberSchedules: {
        orderBy: { dayOfWeek: 'asc' },
      },
    },
    orderBy: { name: 'asc' },
  });
}

export async function adminCreateBarber(data: {
  name: string;
  bio?: string;
  avatarUrl?: string;
}) {
  const barber = await prisma.barber.create({ data });

  for (let day = 0; day <= 6; day++) {
    await prisma.barberSchedule.create({
      data: {
        barberId: barber.id,
        dayOfWeek: day,
        startTime: '08:00',
        endTime: '19:00',
        isWorking: day !== 0,
      },
    });
  }

  return prisma.barber.findUnique({
    where: { id: barber.id },
    include: { barberSchedules: true },
  });
}

export async function adminDeleteBarber(id: string) {
  const barber = await prisma.barber.findUnique({ where: { id } });
  if (!barber) throw new Error('Barbeiro não encontrado.');
  return prisma.barber.update({ where: { id }, data: { isActive: false } });
}

// ── Services ──────────────────────────────────────────────────────────────────

export async function adminListServices() {
  return prisma.service.findMany({ orderBy: { durationMinutes: 'asc' } });
}

export async function adminCreateService(data: {
  key: string;
  name: string;
  description?: string;
  durationMinutes: number;
  price: number;
}) {
  const existing = await prisma.service.findUnique({ where: { key: data.key } });
  if (existing) throw new Error('Já existe um serviço com essa chave.');
  return prisma.service.create({ data });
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
) {
  const service = await prisma.service.findUnique({ where: { id } });
  if (!service) throw new Error('Serviço não encontrado.');
  return prisma.service.update({ where: { id }, data });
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
) {
  const { schedules, ...barberData } = data;

  await prisma.barber.update({ where: { id }, data: barberData });

  if (schedules) {
    for (const schedule of schedules) {
      await prisma.barberSchedule.upsert({
        where: { barberId_dayOfWeek: { barberId: id, dayOfWeek: schedule.dayOfWeek } },
        update: {
          startTime: schedule.startTime,
          endTime: schedule.endTime,
          isWorking: schedule.isWorking,
        },
        create: {
          barberId: id,
          dayOfWeek: schedule.dayOfWeek,
          startTime: schedule.startTime,
          endTime: schedule.endTime,
          isWorking: schedule.isWorking,
        },
      });
    }
  }

  return prisma.barber.findUnique({
    where: { id },
    include: { barberSchedules: { orderBy: { dayOfWeek: 'asc' } } },
  });
}
