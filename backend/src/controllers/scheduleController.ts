import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';

const prisma = new PrismaClient();

const scheduleSchema = z.object({
  roomId: z.number(),
  day: z.enum(['LUNES', 'MARTES', 'MIERCOLES', 'JUEVES', 'VIERNES']),
  startHour: z.number().min(6).max(21),
  teacherId: z.number(),
  subject: z.string().min(1),
});

export const getSchedulesByRoom = async (req: Request, res: Response) => {
  try {
    const { roomId } = req.params;
    const schedules = await prisma.schedule.findMany({
      where: { roomId: Number(roomId) },
      include: {
        school: { select: { id: true, name: true, color: true } },
        teacher: { select: { id: true, name: true } },
        room: { select: { number: true, block: { select: { name: true } } } },
      },
      orderBy: [{ day: 'asc' }, { startHour: 'asc' }],
    });
    res.json(schedules);
  } catch (error) {
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

export const createSchedule = async (req: Request, res: Response) => {
  try {
    const data = scheduleSchema.parse(req.body);
    const userRole = req.user?.role;

    if (userRole === 'SCHOOL') {
      data.schoolId = req.user?.schoolId;
    }

    const existingSchedule = await prisma.schedule.findFirst({
      where: {
        roomId: data.roomId,
        day: data.day,
        startHour: data.startHour,
      },
      include: {
        school: { select: { name: true } },
        teacher: { select: { name: true } },
      },
    });

    if (existingSchedule) {
      return res.status(409).json({
        error: 'Este horario ya está reservado',
        occupiedBy: {
          school: existingSchedule.school?.name,
          teacher: existingSchedule.teacher?.name,
          subject: existingSchedule.subject,
        },
      });
    }

    const schedule = await prisma.schedule.create({
      data: {
        ...data,
        endHour: data.startHour + 1,
      },
      include: {
        school: true,
        teacher: true,
        room: true,
      },
    });

    res.status(201).json(schedule);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors });
    }
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

export const deleteSchedule = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const schedule = await prisma.schedule.findUnique({
      where: { id: Number(id) },
    });

    if (!schedule) {
      return res.status(404).json({ error: 'Horario no encontrado' });
    }

    if (req.user?.role === 'SCHOOL' && schedule.schoolId !== req.user?.schoolId) {
      return res.status(403).json({ error: 'No tienes permisos para eliminar este horario' });
    }

    await prisma.schedule.delete({ where: { id: Number(id) } });
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};