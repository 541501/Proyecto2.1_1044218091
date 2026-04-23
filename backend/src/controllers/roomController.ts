import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';

const prisma = new PrismaClient();

const roomSchema = z.object({
  number: z.string().min(1),
  blockId: z.number(),
});

export const getRooms = async (req: Request, res: Response) => {
  try {
    const { blockId } = req.query;
    const rooms = await prisma.room.findMany({
      where: blockId ? { blockId: Number(blockId) } : {},
      include: {
        block: {
          select: {
            name: true,
            school: { select: { name: true } },
          },
        },
      },
    });
    res.json(rooms);
  } catch (error) {
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

export const createRoom = async (req: Request, res: Response) => {
  try {
    const data = roomSchema.parse(req.body);
    const room = await prisma.room.create({ data });
    res.status(201).json(room);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors });
    }
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

export const updateRoom = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const data = roomSchema.partial().parse(req.body);
    const room = await prisma.room.update({
      where: { id: Number(id) },
      data,
    });
    res.json(room);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors });
    }
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

export const deleteRoom = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const hasSchedules = await prisma.schedule.findFirst({
      where: { roomId: Number(id) },
    });

    if (hasSchedules) {
      return res.status(409).json({ error: 'No se puede eliminar: tiene horarios asignados' });
    }

    await prisma.room.delete({ where: { id: Number(id) } });
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};