import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';

const prisma = new PrismaClient();

const schoolSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
  color: z.string().optional(),
});

export const getSchools = async (req: Request, res: Response) => {
  try {
    const schools = await prisma.school.findMany({
      include: {
        _count: {
          select: { blocks: true },
        },
      },
    });
    res.json(schools);
  } catch (error) {
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

export const createSchool = async (req: Request, res: Response) => {
  try {
    const data = schoolSchema.parse(req.body);
    const school = await prisma.school.create({ data });
    res.status(201).json(school);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors });
    }
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

export const updateSchool = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const data = schoolSchema.partial().parse(req.body);
    const school = await prisma.school.update({
      where: { id: Number(id) },
      data,
    });
    res.json(school);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors });
    }
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

export const deleteSchool = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const hasSchedules = await prisma.schedule.findFirst({
      where: { schoolId: Number(id) },
    });

    if (hasSchedules) {
      return res.status(409).json({ error: 'No se puede eliminar: tiene horarios asignados' });
    }

    await prisma.school.delete({ where: { id: Number(id) } });
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};