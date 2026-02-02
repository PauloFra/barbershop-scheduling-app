import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const DAYS = [1, 2, 3, 4, 5, 6]; // Monday to Saturday

async function main() {
  console.log('🌱 Seeding database...');

  // Admin user
  const adminHash = await bcrypt.hash('admin123', 12);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@barbearia.com' },
    update: {},
    create: {
      name: 'Dono da Barbearia',
      email: 'admin@barbearia.com',
      passwordHash: adminHash,
      role: 'ADMIN',
      phone: '(11) 99999-0000',
    },
  });
  console.log('✅ Admin created:', admin.email);

  // Test client
  const clientHash = await bcrypt.hash('cliente123', 12);
  const client = await prisma.user.upsert({
    where: { email: 'cliente@teste.com' },
    update: {},
    create: {
      name: 'Cliente Teste',
      email: 'cliente@teste.com',
      passwordHash: clientHash,
      role: 'CLIENT',
      phone: '(11) 98888-1111',
    },
  });
  console.log('✅ Client created:', client.email);

  // Barbers
  const barbersData = [
    {
      name: 'Carlos Silva',
      bio: 'Especialista em cortes clássicos e barba estilizada com 10 anos de experiência.',
      avatarUrl: null,
    },
    {
      name: 'Diego Santos',
      bio: 'Apaixonado por degradê e cortes modernos. Mestre em sobrancelhas perfeitas.',
      avatarUrl: null,
    },
    {
      name: 'Thiago Oliveira',
      bio: 'Referência em barba longa e cuidados capilares. Atende com hora marcada.',
      avatarUrl: null,
    },
  ];

  for (const barberData of barbersData) {
    const existing = await prisma.barber.findFirst({
      where: { name: barberData.name },
    });

    let barber;
    if (existing) {
      barber = existing;
    } else {
      barber = await prisma.barber.create({ data: barberData });
    }

    // Create schedules Mon-Sat
    for (const day of DAYS) {
      await prisma.barberSchedule.upsert({
        where: {
          barberId_dayOfWeek: { barberId: barber.id, dayOfWeek: day },
        },
        update: {},
        create: {
          barberId: barber.id,
          dayOfWeek: day,
          startTime: '08:00',
          endTime: '19:00',
          isWorking: true,
        },
      });
    }
    // Sunday - not working
    await prisma.barberSchedule.upsert({
      where: {
        barberId_dayOfWeek: { barberId: barber.id, dayOfWeek: 0 },
      },
      update: {},
      create: {
        barberId: barber.id,
        dayOfWeek: 0,
        startTime: '08:00',
        endTime: '19:00',
        isWorking: false,
      },
    });

    console.log('✅ Barber created with schedule:', barber.name);
  }

  // Services
  const servicesData = [
    {
      key: 'CORTE_E_BARBA',
      name: 'Corte e Barba',
      description: 'Corte de cabelo completo + modelagem e acabamento da barba.',
      durationMinutes: 60,
      price: 50.0,
    },
    {
      key: 'BARBA',
      name: 'Barba',
      description: 'Modelagem, alinhamento e hidratação da barba.',
      durationMinutes: 30,
      price: 30.0,
    },
    {
      key: 'SOBRANCELHA',
      name: 'Sobrancelha',
      description: 'Design e alinhamento das sobrancelhas.',
      durationMinutes: 15,
      price: 15.0,
    },
  ];

  for (const svc of servicesData) {
    await prisma.service.upsert({
      where: { key: svc.key },
      update: {},
      create: svc,
    });
    console.log('✅ Service created:', svc.name);
  }

  console.log('🎉 Seed complete!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
