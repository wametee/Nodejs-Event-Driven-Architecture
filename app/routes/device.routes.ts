import { Router, Request, Response } from 'express';
import { body, validationResult } from 'express-validator';
import { deviceService } from '../services/DeviceService';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = Router();

// All routes require authentication
router.use(authenticate);

/**
 * POST /api/devices/pair
 * Pair a new IoT device
 */
router.post(
  '/pair',
  [
    body('name').trim().notEmpty(),
    body('type').isIn(['wearable', 'feeder', 'water_dispenser', 'activity_tracker', 'other']),
    body('serialNumber').trim().notEmpty(),
    body('petId').notEmpty(),
  ],
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        res.status(400).json({ errors: errors.array() });
        return;
      }

      const device = await deviceService.pairDevice({
        ...req.body,
        ownerId: req.userId!,
      });

      res.status(201).json({
        message: 'Device paired successfully',
        device,
      });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }
);

/**
 * POST /api/devices/:deviceId/data
 * Receive data from IoT device (simulates real-time streaming)
 */
router.post(
  '/:deviceId/data',
  [
    body('temperature').optional().isFloat(),
    body('heartRate').optional().isInt({ min: 0 }),
    body('activityLevel').optional().isInt({ min: 0, max: 100 }),
    body('sleepHours').optional().isFloat({ min: 0, max: 24 }),
    body('foodIntake').optional().isFloat({ min: 0 }),
    body('waterIntake').optional().isFloat({ min: 0 }),
    body('weight').optional().isFloat({ min: 0 }),
    body('batteryLevel').optional().isInt({ min: 0, max: 100 }),
  ],
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        res.status(400).json({ errors: errors.array() });
        return;
      }

      await deviceService.receiveDeviceData(req.params.deviceId, req.body);

      res.json({
        message: 'Device data received and processed',
      });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }
);

/**
 * POST /api/devices/:deviceId/sync
 * Synchronize multiple data records from device
 */
router.post(
  '/:deviceId/sync',
  [body('data').isArray()],
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        res.status(400).json({ errors: errors.array() });
        return;
      }

      const syncedCount = await deviceService.syncDeviceData(req.params.deviceId, req.body.data);

      res.json({
        message: 'Device data synchronized successfully',
        recordsSynced: syncedCount,
      });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }
);

/**
 * GET /api/devices/pet/:petId
 * Get all devices for a pet
 */
router.get('/pet/:petId', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const devices = await deviceService.getDevicesByPet(req.params.petId, req.userId!);
    res.json({ devices });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/devices/:deviceId
 * Get device by ID
 */
router.get('/:deviceId', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const device = await deviceService.getDeviceById(req.params.deviceId, req.userId!);
    if (!device) {
      res.status(404).json({ error: 'Device not found' });
      return;
    }
    res.json({ device });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * PUT /api/devices/:deviceId
 * Update device information
 */
router.put('/:deviceId', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const device = await deviceService.updateDevice(req.params.deviceId, req.userId!, req.body);
    res.json({
      message: 'Device updated successfully',
      device,
    });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

/**
 * DELETE /api/devices/:deviceId/unpair
 * Unpair a device
 */
router.delete('/:deviceId/unpair', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    await deviceService.unpairDevice(req.params.deviceId, req.userId!);
    res.json({ message: 'Device unpaired successfully' });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

export default router;




