import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';

const prisma = new PrismaClient();

const blockSchema = z.object({
  name: z.string().min(1),
  schoolId: z.number(),
});

export const getBlocks = async (req: Request, res: Response) => {
  try {
    const { schoolId } = req.query;
    const blocks = await prisma.block.findMany({
      where: schoolId ? { schoolId: Number(schoolId) } : {},
      include: { school: { select: { name: true } } },
    });
    res.json(blocks);
  } catch (error) {
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

export const createBlock = async (req: Request, res: Response) => {
  try {
    const data = blockSchema.parse(req.body);
    const block = await prisma.block.create({ data });
    res.status(201).json(block);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors });
    }
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

export const updateBlock = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const data = blockSchema.partial().parse(req.body);
    const block = await prisma.block.update({
      where: { id: Number(id) },
      data,
    });
    res.json(block);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors });
    }
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

export const deleteBlock = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const hasSchedules = await prisma.schedule.findFirst({
      where: { blockId: Number(id) },
    });

    if (hasSchedules) {
      return res.status(409).json({ error: 'No se puede eliminar: tiene horarios asignados' });
    }

    await prisma.block.delete({ where: { id: Number(id) } });
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};