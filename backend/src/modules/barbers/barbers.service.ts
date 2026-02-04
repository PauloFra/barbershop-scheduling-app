import { prisma } from '../../config/prisma';
import { getRedis } from '../../config/redis';
import { generateSlots, BookedBlock } from '../../utils/timeSlots';
import { SLOTS_CACHE_TTL_SECONDS, DEFAULT_START_TIME, DEFAULT_END_TIME } from '../../config/constants';
import { parseISO, getDay } from 'date-fns';

export async function listBarbers() {
  return prisma.barber.findMany({
    where: { isActive: true },
    select: {
      id: true,
      name: true,
      avatarUrl: true,
      bio: true,
    },
    orderBy: { name: 'asc' },
  });
}

export async function getBarberSlots(barberId: string, dateStr: string, serviceKey: string) {
  const redis = getRedis();
  const cacheKey = `slots_cache:${barberId}:${dateStr}:${serviceKey}`;

  // Try cache first
  const cached = await redis.get(cacheKey);
  if (cached) {
    return JSON.parse(cached);
  }

  // Look up service from DB
  const service = await prisma.service.findUnique({ where: { key: serviceKey, isActive: true } });
  if (!service) throw new Error('Serviço não encontrado.');

  // Validate barber exists
  const barber = await prisma.barber.findUnique({
    where: { id: barberId, isActive: true },
  });
  if (!barber) throw new Error('Barbeiro não encontrado.');

  // Get barber schedule for that day
  const date = parseISO(dateStr);
  const dayOfWeek = getDay(date);

  const schedule = await prisma.barberSchedule.findUnique({
    where: { barberId_dayOfWeek: { barberId, dayOfWeek } },
  });

  if (!schedule || !schedule.isWorking) {
    return [];
  }

  // Get booked appointments for that barber on that date
  const startOfDay = new Date(`${dateStr}T00:00:00.000Z`);
  const endOfDay = new Date(`${dateStr}T23:59:59.999Z`);

  const appointments = await prisma.appointment.findMany({
    where: {
      barberId,
      startsAt: { gte: startOfDay, lte: endOfDay },
      status: { in: ['PENDING', 'CONFIRMED'] },
    },
    select: { startsAt: true, endsAt: true },
  });

  const bookedBlocks: BookedBlock[] = appointments.map((a) => ({
    startsAt: a.startsAt,
    endsAt: a.endsAt,
  }));

  const slots = generateSlots(
    dateStr,
    schedule.startTime || DEFAULT_START_TIME,
    schedule.endTime || DEFAULT_END_TIME,
    service.durationMinutes,
    bookedBlocks
  );

  // Cache result
  await redis.set(cacheKey, JSON.stringify(slots), 'EX', SLOTS_CACHE_TTL_SECONDS);

  return slots;
}
