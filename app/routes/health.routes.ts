import { Router, Request, Response } from 'express';
import { body, validationResult } from 'express-validator';
import { healthService } from '../services/HealthService';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = Router();

// All routes require authentication
router.use(authenticate);

/**
 * POST /api/health/data
 * Record health data (can be from IoT device or manual entry)
 */
router.post(
  '/data',
  [
    body('petId').notEmpty(),
    body('temperature').optional().isFloat(),
    body('heartRate').optional().isInt({ min: 0 }),
    body('activityLevel').optional().isInt({ min: 0, max: 100 }),
    body('sleepHours').optional().isFloat({ min: 0, max: 24 }),
    body('foodIntake').optional().isFloat({ min: 0 }),
    body('waterIntake').optional().isFloat({ min: 0 }),
    body('weight').optional().isFloat({ min: 0 }),
  ],
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        res.status(400).json({ errors: errors.array() });
        return;
      }

      const healthData = await healthService.recordHealthData({
        ...req.body,
        deviceId: req.body.deviceId,
      });

      res.status(201).json({
        message: 'Health data recorded successfully',
        healthData,
      });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }
);

/**
 * GET /api/health/data/:petId
 * Get health data for a pet
 */
router.get('/data/:petId', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const limit = parseInt(req.query.limit as string) || 100;
    const healthData = await healthService.getHealthData(req.params.petId, limit);
    res.json({ healthData });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/health/alerts/:petId
 * Get health alerts for a pet
 */
router.get('/alerts/:petId', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const unreadOnly = req.query.unreadOnly === 'true';
    const alerts = await healthService.getHealthAlerts(req.params.petId, unreadOnly);
    res.json({ alerts });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * PUT /api/health/alerts/:alertId/read
 * Mark alert as read
 */
router.put('/alerts/:alertId/read', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    // In a real app, you'd verify the pet belongs to the user
    await healthService.markAlertAsRead(req.params.alertId, req.body.petId);
    res.json({ message: 'Alert marked as read' });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

/**
 * PUT /api/health/alerts/:alertId/resolve
 * Resolve alert
 */
router.put('/alerts/:alertId/resolve', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    await healthService.resolveAlert(req.params.alertId, req.body.petId);
    res.json({ message: 'Alert resolved' });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

export default router;




