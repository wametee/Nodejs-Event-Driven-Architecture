import Pet, { IPet } from '../models/Pet';
import { petEventEmitter } from '../events/PetEventEmitter';
import { healthEventEmitter } from '../events/HealthEventEmitter';

/**
 * PetService - Event-driven pet management
 * 
 * Demonstrates how services emit events that trigger
 * other parts of the system to react
 */
export class PetService {
  /**
   * Register a new pet - emits 'pet:registered' event
   */
  async createPet(petData: {
    name: string;
    species: 'dog' | 'cat' | 'bird' | 'rabbit' | 'other';
    breed?: string;
    age: number;
    weight?: number;
    gender?: 'male' | 'female' | 'unknown';
    ownerId: string;
    veterinarianId?: string;
    medicalHistory?: string[];
    allergies?: string[];
    medications?: string[];
  }): Promise<IPet> {
    const pet = new Pet(petData);
    await pet.save();

    // Emit event - listeners can send welcome notifications, create default health records, etc.
    petEventEmitter.emitPetRegistered(pet);

    return pet;
  }

  /**
   * Get all pets for an owner
   */
  async getPetsByOwner(ownerId: string): Promise<IPet[]> {
    return Pet.find({ ownerId, isActive: true }).populate('veterinarianId', 'firstName lastName email');
  }

  /**
   * Get pet by ID
   */
  async getPetById(petId: string, ownerId?: string): Promise<IPet | null> {
    const query: any = { _id: petId, isActive: true };
    if (ownerId) {
      query.ownerId = ownerId;
    }
    return Pet.findOne(query).populate('veterinarianId', 'firstName lastName email');
  }

  /**
   * Update pet information - emits 'pet:updated' event
   */
  async updatePet(petId: string, ownerId: string, updates: Partial<IPet>): Promise<IPet> {
    const pet = await Pet.findOneAndUpdate(
      { _id: petId, ownerId, isActive: true },
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!pet) {
      throw new Error('Pet not found');
    }

    // Emit event
    petEventEmitter.emitPetUpdated(petId, updates);

    return pet;
  }

  /**
   * Assign pet to veterinarian - emits 'pet:assignedToVet' event
   */
  async assignToVeterinarian(petId: string, ownerId: string, veterinarianId: string): Promise<IPet> {
    const pet = await Pet.findOneAndUpdate(
      { _id: petId, ownerId, isActive: true },
      { $set: { veterinarianId } },
      { new: true }
    );

    if (!pet) {
      throw new Error('Pet not found');
    }

    // Emit event - listeners can notify veterinarian, create welcome message, etc.
    petEventEmitter.emitPetAssignedToVet(petId, veterinarianId);

    return pet;
  }

  /**
   * Delete pet (soft delete)
   */
  async deletePet(petId: string, ownerId: string): Promise<void> {
    const pet = await Pet.findOneAndUpdate(
      { _id: petId, ownerId },
      { $set: { isActive: false } },
      { new: true }
    );

    if (!pet) {
      throw new Error('Pet not found');
    }
  }
}

export const petService = new PetService();




