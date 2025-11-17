import express from 'express';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';
import { authenticate, requireAdmin, AuthRequest } from '../middleware/auth';
import type { CreateHardwareRequest, UpdateHardwareRequest } from '@reserveme/shared';

const router = express.Router();
const prisma = new PrismaClient();

const createHardwareSchema = z.object({
  name: z.string().min(1),
  description: z.string(),
  category: z.string().min(1),
  imageUrl: z.string().url().optional()
});

const updateHardwareSchema = z.object({
  name: z.string().min(1).optional(),
  description: z.string().optional(),
  category: z.string().min(1).optional(),
  status: z.enum(['available', 'reserved', 'maintenance']).optional(),
  imageUrl: z.string().url().optional()
});

// Get all hardware
router.get('/', async (req, res) => {
  const { category, status } = req.query;

  const hardware = await prisma.hardware.findMany({
    where: {
      ...(category && { category: category as string }),
      ...(status && { status: status as string })
    },
    orderBy: { name: 'asc' }
  });

  res.json(hardware);
});

// Get hardware by ID
router.get('/:id', async (req, res) => {
  const id = parseInt(req.params.id);

  const hardware = await prisma.hardware.findUnique({
    where: { id },
    include: {
      reservations: {
        where: {
          status: { in: ['pending', 'confirmed'] },
          endDate: { gte: new Date() }
        },
        orderBy: { startDate: 'asc' }
      }
    }
  });

  if (!hardware) {
    return res.status(404).json({ error: 'Hardware not found' });
  }

  res.json(hardware);
});

// Create hardware (admin only)
router.post('/', authenticate, requireAdmin, async (req: AuthRequest, res) => {
  try {
    const data = createHardwareSchema.parse(req.body) as CreateHardwareRequest;

    const hardware = await prisma.hardware.create({
      data: {
        name: data.name,
        description: data.description,
        category: data.category,
        imageUrl: data.imageUrl,
        status: 'available'
      }
    });

    res.status(201).json(hardware);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors });
    }
    throw error;
  }
});

// Update hardware (admin only)
router.put('/:id', authenticate, requireAdmin, async (req: AuthRequest, res) => {
  try {
    const id = parseInt(req.params.id);
    const data = updateHardwareSchema.parse(req.body) as UpdateHardwareRequest;

    const hardware = await prisma.hardware.update({
      where: { id },
      data
    });

    res.json(hardware);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors });
    }
    throw error;
  }
});

// Delete hardware (admin only)
router.delete('/:id', authenticate, requireAdmin, async (req: AuthRequest, res) => {
  const id = parseInt(req.params.id);

  await prisma.hardware.delete({
    where: { id }
  });

  res.status(204).send();
});

export default router;
