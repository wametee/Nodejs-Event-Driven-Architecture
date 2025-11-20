import { EventEmitter } from 'events';
import { IPet } from '../models/Pet';

/**
 * PetEventEmitter - Handles pet-related events
 * 
 * Event-driven architecture for pet management:
 * - Pet lifecycle events trigger various actions
 * - Modular event handling for different features
 */
class PetEventEmitter extends EventEmitter {
  constructor() {
    super();
    this.setMaxListeners(20);
  }

  /**
   * Emits when a new pet is registered
   */
  emitPetRegistered(pet: IPet): void {
    this.emit('pet:registered', { pet, timestamp: new Date() });
  }

  /**
   * Emits when pet information is updated
   */
  emitPetUpdated(petId: string, updates: Partial<IPet>): void {
    this.emit('pet:updated', { petId, updates, timestamp: new Date() });
  }

  /**
   * Emits when a pet is assigned to a veterinarian
   */
  emitPetAssignedToVet(petId: string, veterinarianId: string): void {
    this.emit('pet:assignedToVet', { petId, veterinarianId, timestamp: new Date() });
  }
}

export const petEventEmitter = new PetEventEmitter();




