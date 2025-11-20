import { Router, Request, Response } from 'express';
import { body, validationResult } from 'express-validator';
import { appointmentService } from '../services/AppointmentService';
import { authenticate, AuthRequest, authorize } from '../middleware/auth';

const router = Router();

// All routes require authentication
router.use(authenticate);

/**
 * POST /api/appointments
 * Schedule a new appointment
 */
router.post(
  '/',
  [
    body('petId').notEmpty(),
    body('veterinarianId').notEmpty(),
    body('scheduledAt').isISO8601(),
    body('reason').optional().trim(),
  ],
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        res.status(400).json({ errors: errors.array() });
        return;
      }

      const appointment = await appointmentService.scheduleAppointment({
        ...req.body,
        ownerId: req.userId!,
      });

      res.status(201).json({
        message: 'Appointment scheduled successfully',
        appointment,
      });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }
);

/**
 * GET /api/appointments
 * Get appointments for the authenticated user
 */
router.get('/', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const status = req.query.status as string | undefined;
    const appointments = await appointmentService.getAppointments(
      req.userId!,
      req.userRole as 'owner' | 'veterinarian',
      status
    );
    res.json({ appointments });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/appointments/:id
 * Get appointment by ID
 */
router.get('/:id', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const appointment = await appointmentService.getAppointmentById(req.params.id, req.userId!);
    if (!appointment) {
      res.status(404).json({ error: 'Appointment not found' });
      return;
    }
    res.json({ appointment });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * PUT /api/appointments/:id/complete
 * Complete an appointment (veterinarian only)
 */
router.put(
  '/:id/complete',
  authorize('veterinarian'),
  [body('notes').optional().trim()],
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const appointment = await appointmentService.completeAppointment(
        req.params.id,
        req.userId!,
        req.body.notes
      );
      res.json({
        message: 'Appointment completed successfully',
        appointment,
      });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }
);

/**
 * PUT /api/appointments/:id/cancel
 * Cancel an appointment
 */
router.put(
  '/:id/cancel',
  [body('reason').optional().trim()],
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const appointment = await appointmentService.cancelAppointment(
        req.params.id,
        req.userId!,
        req.body.reason
      );
      res.json({
        message: 'Appointment cancelled successfully',
        appointment,
      });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }
);

/**
 * PUT /api/appointments/:id/reschedule
 * Reschedule an appointment
 */
router.put(
  '/:id/reschedule',
  [body('newDate').isISO8601()],
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        res.status(400).json({ errors: errors.array() });
        return;
      }

      const appointment = await appointmentService.rescheduleAppointment(
        req.params.id,
        req.userId!,
        new Date(req.body.newDate)
      );
      res.json({
        message: 'Appointment rescheduled successfully',
        appointment,
      });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }
);

export default router;




