import { EventEmitter } from 'events';
import { IUser } from '../models/User';

/**
 * AuthEventEmitter - Handles authentication-related events
 * 
 * This event emitter follows Node.js event-driven architecture principles:
 * - Events represent state changes (user registered, logged in, etc.)
 * - Listeners react to these events asynchronously
 * - Non-blocking event processing
 */
class AuthEventEmitter extends EventEmitter {
  constructor() {
    super();
    this.setMaxListeners(20); // Allow multiple listeners
  }

  /**
   * Emits when a user successfully registers
   */
  emitUserRegistered(user: IUser): void {
    this.emit('user:registered', { user, timestamp: new Date() });
  }

  /**
   * Emits when a user successfully logs in
   */
  emitUserLoggedIn(user: IUser, ipAddress?: string): void {
    this.emit('user:loggedIn', { user, ipAddress, timestamp: new Date() });
  }

  /**
   * Emits when a user logs out
   */
  emitUserLoggedOut(userId: string): void {
    this.emit('user:loggedOut', { userId, timestamp: new Date() });
  }

  /**
   * Emits when authentication fails
   */
  emitAuthFailed(email: string, reason: string): void {
    this.emit('auth:failed', { email, reason, timestamp: new Date() });
  }

  /**
   * Emits when a user profile is updated
   */
  emitProfileUpdated(userId: string, updates: Partial<IUser>): void {
    this.emit('profile:updated', { userId, updates, timestamp: new Date() });
  }
}

// Singleton instance - following event-driven pattern
export const authEventEmitter = new AuthEventEmitter();




