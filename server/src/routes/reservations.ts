import express from 'express';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';
import { authenticate, requireAdmin, AuthRequest } from '../middleware/auth';
import { sendReservationConfirmation } from '../services/email';
import type { CreateReservationRequest, UpdateReservationRequest } from '@reserveme/shared';

const router = express.Router();
const prisma = new PrismaClient();

const createReservationSchema = z.object({
  hardwareId: z.number().int().positive(),
  startDate: z.string().datetime(),
  endDate: z.string().datetime(),
  notes: z.string().optional()
});

const updateReservationSchema = z.object({
  status: z.enum(['pending', 'confirmed', 'cancelled', 'completed']).optional(),
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
  notes: z.string().optional()
});

// Check for reservation conflicts
async function hasConflict(
  hardwareId: number,
  startDate: Date,
  endDate: Date,
  excludeReservationId?: number
): Promise<boolean> {
  const conflicts = await prisma.reservation.findMany({
    where: {
      hardwareId,
      id: excludeReservationId ? { not: excludeReservationId } : undefined,
      status: { in: ['pending', 'confirmed'] },
      OR: [
        {
          AND: [
            { startDate: { lte: startDate } },
            { endDate: { gt: startDate } }
          ]
        },
        {
          AND: [
            { startDate: { lt: endDate } },
            { endDate: { gte: endDate } }
          ]
        },
        {
          AND: [
            { startDate: { gte: startDate } },
            { endDate: { lte: endDate } }
          ]
        }
      ]
    }
  });

  return conflicts.length > 0;
}

// Get all reservations (with filters)
router.get('/', authenticate, async (req: AuthRequest, res) => {
  const { userId, hardwareId, status } = req.query;
  const isAdmin = req.user?.role === 'admin';

  const reservations = await prisma.reservation.findMany({
    where: {
      ...(userId && { userId: parseInt(userId as string) }),
      ...(hardwareId && { hardwareId: parseInt(hardwareId as string) }),
      ...(status && { status: status as string }),
      ...(!isAdmin && { userId: req.user!.id })
    },
    include: {
      user: {
        select: { id: true, email: true, name: true, role: true, createdAt: true }
      },
      hardware: true
    },
    orderBy: { startDate: 'desc' }
  });

  res.json(reservations);
});

// Get reservation by ID
router.get('/:id', authenticate, async (req: AuthRequest, res) => {
  const id = parseInt(req.params.id);
  const isAdmin = req.user?.role === 'admin';

  const reservation = await prisma.reservation.findUnique({
    where: { id },
    include: {
      user: {
        select: { id: true, email: true, name: true, role: true, createdAt: true }
      },
      hardware: true
    }
  });

  if (!reservation) {
    return res.status(404).json({ error: 'Reservation not found' });
  }

  // Users can only see their own reservations unless admin
  if (!isAdmin && reservation.userId !== req.user!.id) {
    return res.status(403).json({ error: 'Access denied' });
  }

  res.json(reservation);
});

// Create reservation
router.post('/', authenticate, async (req: AuthRequest, res) => {
  try {
    const data = createReservationSchema.parse(req.body) as CreateReservationRequest;
    const startDate = new Date(data.startDate);
    const endDate = new Date(data.endDate);

    // Validate dates
    if (startDate >= endDate) {
      return res.status(400).json({ error: 'End date must be after start date' });
    }

    if (startDate < new Date()) {
      return res.status(400).json({ error: 'Start date must be in the future' });
    }

    // Check for conflicts
    const conflict = await hasConflict(data.hardwareId, startDate, endDate);
    if (conflict) {
      return res.status(409).json({
        error: 'Hardware is already reserved for this time period'
      });
    }

    // Create reservation
    const reservation = await prisma.reservation.create({
      data: {
        userId: req.user!.id,
        hardwareId: data.hardwareId,
        startDate,
        endDate,
        notes: data.notes,
        status: 'confirmed'
      },
      include: {
        user: {
          select: { id: true, email: true, name: true, role: true, createdAt: true }
        },
        hardware: true
      }
    });

    // Send confirmation email
    try {
      await sendReservationConfirmation(reservation);
    } catch (emailError) {
      console.error('Failed to send confirmation email:', emailError);
      // Don't fail the reservation if email fails
    }

    res.status(201).json(reservation);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors });
    }
    throw error;
  }
});

// Update reservation
router.put('/:id', authenticate, async (req: AuthRequest, res) => {
  try {
    const id = parseInt(req.params.id);
    const data = updateReservationSchema.parse(req.body) as UpdateReservationRequest;
    const isAdmin = req.user?.role === 'admin';

    const existing = await prisma.reservation.findUnique({
      where: { id }
    });

    if (!existing) {
      return res.status(404).json({ error: 'Reservation not found' });
    }

    // Users can only update their own reservations unless admin
    if (!isAdmin && existing.userId !== req.user!.id) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // If updating dates, check for conflicts
    if (data.startDate || data.endDate) {
      const startDate = data.startDate ? new Date(data.startDate) : existing.startDate;
      const endDate = data.endDate ? new Date(data.endDate) : existing.endDate;

      if (startDate >= endDate) {
        return res.status(400).json({ error: 'End date must be after start date' });
      }

      const conflict = await hasConflict(existing.hardwareId, startDate, endDate, id);
      if (conflict) {
        return res.status(409).json({
          error: 'Hardware is already reserved for this time period'
        });
      }
    }

    const reservation = await prisma.reservation.update({
      where: { id },
      data: {
        ...(data.status && { status: data.status }),
        ...(data.startDate && { startDate: new Date(data.startDate) }),
        ...(data.endDate && { endDate: new Date(data.endDate) }),
        ...(data.notes !== undefined && { notes: data.notes })
      },
      include: {
        user: {
          select: { id: true, email: true, name: true, role: true, createdAt: true }
        },
        hardware: true
      }
    });

    res.json(reservation);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors });
    }
    throw error;
  }
});

// Delete/Cancel reservation
router.delete('/:id', authenticate, async (req: AuthRequest, res) => {
  const id = parseInt(req.params.id);
  const isAdmin = req.user?.role === 'admin';

  const reservation = await prisma.reservation.findUnique({
    where: { id }
  });

  if (!reservation) {
    return res.status(404).json({ error: 'Reservation not found' });
  }

  // Users can only delete their own reservations unless admin
  if (!isAdmin && reservation.userId !== req.user!.id) {
    return res.status(403).json({ error: 'Access denied' });
  }

  await prisma.reservation.update({
    where: { id },
    data: { status: 'cancelled' }
  });

  res.status(204).send();
});

export default router;
