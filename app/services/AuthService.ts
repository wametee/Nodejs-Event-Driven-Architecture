import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User, { IUser } from '../models/User';
import { authEventEmitter } from '../events/AuthEventEmitter';

/**
 * AuthService - Demonstrates event-driven authentication
 * 
 * This service shows how events are emitted after operations,
 * allowing other parts of the system to react asynchronously
 */
export class AuthService {
  private readonly JWT_SECRET: string = process.env.JWT_SECRET || 'your-secret-key';
  private readonly JWT_EXPIRES_IN: string = process.env.JWT_EXPIRES_IN || '7d';

  /**
   * Register a new user - emits 'user:registered' event
   */
  async register(userData: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    role?: 'owner' | 'veterinarian' | 'admin';
    phone?: string;
    address?: string;
  }): Promise<IUser> {
    // Check if user exists
    const existingUser = await User.findOne({ email: userData.email });
    if (existingUser) {
      throw new Error('User with this email already exists');
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(userData.password, 10);

    // Create user
    const user = new User({
      ...userData,
      password: hashedPassword,
      role: userData.role || 'owner',
    });

    await user.save();

    // Emit event - this is non-blocking and allows other listeners to react
    authEventEmitter.emitUserRegistered(user);

    return user;
  }

  /**
   * Login user - emits 'user:loggedIn' event
   */
  async login(email: string, password: string, ipAddress?: string): Promise<{ user: IUser; token: string }> {
    // Find user
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      authEventEmitter.emitAuthFailed(email, 'User not found');
      throw new Error('Invalid credentials');
    }

    // Check if user is active
    if (!user.isActive) {
      authEventEmitter.emitAuthFailed(email, 'Account is inactive');
      throw new Error('Account is inactive');
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      authEventEmitter.emitAuthFailed(email, 'Invalid password');
      throw new Error('Invalid credentials');
    }

    // Generate JWT token
    const token = jwt.sign(
      { userId: user._id, email: user.email, role: user.role },
      this.JWT_SECRET,
      { expiresIn: this.JWT_EXPIRES_IN }
    );

    // Emit event - listeners can log, send notifications, etc.
    authEventEmitter.emitUserLoggedIn(user, ipAddress);

    return { user, token };
  }

  /**
   * Update user profile - emits 'profile:updated' event
   */
  async updateProfile(
    userId: string,
    updates: {
      firstName?: string;
      lastName?: string;
      phone?: string;
      address?: string;
    }
  ): Promise<IUser> {
    const user = await User.findByIdAndUpdate(
      userId,
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!user) {
      throw new Error('User not found');
    }

    // Emit event
    authEventEmitter.emitProfileUpdated(userId, updates);

    return user;
  }

  /**
   * Verify JWT token
   */
  verifyToken(token: string): { userId: string; email: string; role: string } {
    try {
      return jwt.verify(token, this.JWT_SECRET) as { userId: string; email: string; role: string };
    } catch (error) {
      throw new Error('Invalid or expired token');
    }
  }
}

export const authService = new AuthService();

