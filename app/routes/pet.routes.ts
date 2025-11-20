import { Router, Request, Response } from 'express';
import { body, validationResult } from 'express-validator';
import { petService } from '../services/PetService';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = Router();

// All routes require authentication
router.use(authenticate);

/**
 * POST /api/pets
 * Create a new pet
 */
router.post(
  '/',
  [
    body('name').trim().notEmpty(),
    body('species').isIn(['dog', 'cat', 'bird', 'rabbit', 'other']),
    body('age').isInt({ min: 0 }),
    body('weight').optional().isFloat({ min: 0 }),
    body('gender').optional().isIn(['male', 'female', 'unknown']),
  ],
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        res.status(400).json({ errors: errors.array() });
        return;
      }

      const pet = await petService.createPet({
        ...req.body,
        ownerId: req.userId!,
      });

      res.status(201).json({
        message: 'Pet registered successfully',
        pet,
      });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }
);

/**
 * GET /api/pets
 * Get all pets for the authenticated owner
 */
router.get('/', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const pets = await petService.getPetsByOwner(req.userId!);
    res.json({ pets });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/pets/:id
 * Get pet by ID
 */
router.get('/:id', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const pet = await petService.getPetById(req.params.id, req.userId!);
    if (!pet) {
      res.status(404).json({ error: 'Pet not found' });
      return;
    }
    res.json({ pet });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * PUT /api/pets/:id
 * Update pet information
 */
router.put(
  '/:id',
  [
    body('name').optional().trim().notEmpty(),
    body('age').optional().isInt({ min: 0 }),
    body('weight').optional().isFloat({ min: 0 }),
  ],
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        res.status(400).json({ errors: errors.array() });
        return;
      }

      const pet = await petService.updatePet(req.params.id, req.userId!, req.body);
      res.json({
        message: 'Pet updated successfully',
        pet,
      });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }
);

/**
 * POST /api/pets/:id/assign-vet
 * Assign pet to veterinarian
 */
router.post(
  '/:id/assign-vet',
  [body('veterinarianId').notEmpty()],
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        res.status(400).json({ errors: errors.array() });
        return;
      }

      const pet = await petService.assignToVeterinarian(
        req.params.id,
        req.userId!,
        req.body.veterinarianId
      );
      res.json({
        message: 'Pet assigned to veterinarian successfully',
        pet,
      });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }
);

/**
 * DELETE /api/pets/:id
 * Delete pet (soft delete)
 */
router.delete('/:id', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    await petService.deletePet(req.params.id, req.userId!);
    res.json({ message: 'Pet deleted successfully' });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

export default router;




