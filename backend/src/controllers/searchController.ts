import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const searchTeachers = async (req: Request, res: Response) => {
  try {
    const { name } = req.query;

    if (!name || typeof name !== 'string' || name.length < 2) {
      return res.json([]);
    }

    const teachers = await prisma.user.findMany({
      where: {
        role: 'TEACHER',
        name: {
          contains: name,
          mode: 'insensitive',
        },
      },
      include: {
        schedules: {
          include: {
            room: {
              select: {
                number: true,
                block: { select: { name: true } },
              },
            },
            school: { select: { name: true, color: true } },
          },
        },
      },
    });

    const result = teachers.map((teacher) => ({
      id: teacher.id,
      name: teacher.name,
      email: teacher.email,
      classes: teacher.schedules.map((schedule) => ({
        subject: schedule.subject,
        room: schedule.room.number,
        block: schedule.room.block.name,
        school: schedule.school.name,
        schoolColor: schedule.school.color,
        day: schedule.day,
        startHour: schedule.startHour,
        endHour: schedule.endHour,
      })),
    }));

    res.json(result);
  } catch (error) {
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

export const getTeacherById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const teacher = await prisma.user.findUnique({
      where: { id: Number(id) },
      include: {
        schedules: {
          include: {
            room: {
              select: {
                number: true,
                block: { select: { name: true } },
              },
            },
            school: { select: { name: true, color: true } },
          },
        },
      },
    });

    if (!teacher || teacher.role !== 'TEACHER') {
      return res.status(404).json({ error: 'Docente no encontrado' });
    }

    const result = {
      id: teacher.id,
      name: teacher.name,
      email: teacher.email,
      classes: teacher.schedules.map((schedule) => ({
        subject: schedule.subject,
        room: schedule.room.number,
        block: schedule.room.block.name,
        school: schedule.school.name,
        schoolColor: schedule.school.color,
        day: schedule.day,
        startHour: schedule.startHour,
        endHour: schedule.endHour,
      })),
    };

    res.json(result);
  } catch (error) {
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};