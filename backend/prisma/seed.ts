import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  // Crear usuario SuperGod
  const hashedPassword = await bcrypt.hash('Admin123!', 12);
  const superGod = await prisma.user.create({
    data: {
      name: 'Admin NEXUS',
      email: 'admin@usa.edu.co',
      passwordHash: hashedPassword,
      role: 'SUPERGOD',
    },
  });

  // Crear escuelas
  const schools = [
    { name: 'Escuela de Ingeniería', color: '#00d4ff' },
    { name: 'Escuela de Psicología', color: '#a855f7' },
    { name: 'Escuela de Derecho', color: '#f59e0b' },
    { name: 'Escuela de Medicina', color: '#22c55e' },
    { name: 'Escuela de Administración', color: '#f97316' },
  ];

  for (const schoolData of schools) {
    const school = await prisma.school.create({
      data: {
        name: schoolData.name,
        color: schoolData.color,
        blocks: {
          create: ['A', 'B', 'C'].map((blockName) => ({
            name: `Bloque ${blockName}`,
            rooms: {
              create: ['101', '102', '103', '104', '105'].map((roomNumber) => ({
                number: roomNumber,
              })),
            },
          })),
        },
      },
    });
  }

  // Contar entidades creadas
  const userCount = await prisma.user.count();
  const schoolCount = await prisma.school.count();
  const blockCount = await prisma.block.count();
  const roomCount = await prisma.room.count();

  console.log(`✅ ${userCount} usuarios, ${schoolCount} escuelas, ${blockCount} bloques, ${roomCount} salones creados`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });