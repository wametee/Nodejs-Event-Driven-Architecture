import Appointment, { IAppointment } from '../models/Appointment';
import { appointmentEventEmitter } from '../events/AppointmentEventEmitter';

/**
 * AppointmentService - Event-driven appointment management
 * 
 * Demonstrates event-driven architecture for scheduling:
 * - Appointment lifecycle events trigger notifications
 * - Asynchronous event processing
 */
export class AppointmentService {
  /**
   * Schedule appointment - emits 'appointment:scheduled' event
   */
  async scheduleAppointment(appointmentData: {
    petId: string;
    ownerId: string;
    veterinarianId: string;
    scheduledAt: Date;
    reason?: string;
  }): Promise<IAppointment> {
    const appointment = new Appointment({
      ...appointmentData,
      status: 'scheduled',
    });

    await appointment.save();

    // Emit event - listeners can send confirmation emails, calendar invites, etc.
    appointmentEventEmitter.emitAppointmentScheduled(appointment);

    return appointment;
  }

  /**
   * Get appointments for a user
   */
  async getAppointments(
    userId: string,
    role: 'owner' | 'veterinarian',
    status?: string
  ): Promise<IAppointment[]> {
    const query: any = {};
    if (role === 'owner') {
      query.ownerId = userId;
    } else {
      query.veterinarianId = userId;
    }
    if (status) {
      query.status = status;
    }

    return Appointment.find(query)
      .sort({ scheduledAt: 1 })
      .populate('petId', 'name species breed')
      .populate(role === 'owner' ? 'veterinarianId' : 'ownerId', 'firstName lastName email phone');
  }

  /**
   * Get appointment by ID
   */
  async getAppointmentById(appointmentId: string, userId: string): Promise<IAppointment | null> {
    return Appointment.findOne({
      _id: appointmentId,
      $or: [{ ownerId: userId }, { veterinarianId: userId }],
    })
      .populate('petId')
      .populate('ownerId', 'firstName lastName email phone')
      .populate('veterinarianId', 'firstName lastName email phone');
  }

  /**
   * Complete appointment - emits 'appointment:completed' event
   */
  async completeAppointment(appointmentId: string, veterinarianId: string, notes?: string): Promise<IAppointment> {
    const appointment = await Appointment.findOneAndUpdate(
      { _id: appointmentId, veterinarianId },
      { $set: { status: 'completed', notes } },
      { new: true }
    );

    if (!appointment) {
      throw new Error('Appointment not found');
    }

    // Emit event - listeners can send completion notifications, generate reports, etc.
    appointmentEventEmitter.emitAppointmentCompleted(appointmentId, notes);

    return appointment;
  }

  /**
   * Cancel appointment - emits 'appointment:cancelled' event
   */
  async cancelAppointment(appointmentId: string, userId: string, reason?: string): Promise<IAppointment> {
    const appointment = await Appointment.findOneAndUpdate(
      {
        _id: appointmentId,
        $or: [{ ownerId: userId }, { veterinarianId: userId }],
        status: 'scheduled',
      },
      { $set: { status: 'cancelled' } },
      { new: true }
    );

    if (!appointment) {
      throw new Error('Appointment not found or cannot be cancelled');
    }

    // Emit event
    appointmentEventEmitter.emitAppointmentCancelled(appointmentId, reason);

    return appointment;
  }

  /**
   * Reschedule appointment - emits 'appointment:rescheduled' event
   */
  async rescheduleAppointment(
    appointmentId: string,
    userId: string,
    newDate: Date
  ): Promise<IAppointment> {
    const appointment = await Appointment.findOneAndUpdate(
      {
        _id: appointmentId,
        $or: [{ ownerId: userId }, { veterinarianId: userId }],
        status: 'scheduled',
      },
      { $set: { scheduledAt: newDate, status: 'rescheduled' } },
      { new: true }
    );

    if (!appointment) {
      throw new Error('Appointment not found or cannot be rescheduled');
    }

    // Emit event
    appointmentEventEmitter.emitAppointmentRescheduled(appointmentId, newDate);

    return appointment;
  }

  /**
   * Send appointment reminder - emits 'appointment:reminder' event
   */
  async sendReminder(appointment: IAppointment): Promise<void> {
    appointmentEventEmitter.emitAppointmentReminder(appointment);
  }
}

export const appointmentService = new AppointmentService();




