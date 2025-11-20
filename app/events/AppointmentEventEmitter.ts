import { EventEmitter } from 'events';
import { IAppointment } from '../models/Appointment';

/**
 * AppointmentEventEmitter - Handles appointment-related events
 * 
 * Event-driven architecture for appointment management:
 * - Appointment lifecycle events trigger notifications and updates
 * - Asynchronous event processing for better performance
 */
class AppointmentEventEmitter extends EventEmitter {
  constructor() {
    super();
    this.setMaxListeners(20);
  }

  /**
   * Emits when an appointment is scheduled
   */
  emitAppointmentScheduled(appointment: IAppointment): void {
    this.emit('appointment:scheduled', { appointment, timestamp: new Date() });
  }

  /**
   * Emits when an appointment is completed
   */
  emitAppointmentCompleted(appointmentId: string, notes?: string): void {
    this.emit('appointment:completed', { appointmentId, notes, timestamp: new Date() });
  }

  /**
   * Emits when an appointment is cancelled
   */
  emitAppointmentCancelled(appointmentId: string, reason?: string): void {
    this.emit('appointment:cancelled', { appointmentId, reason, timestamp: new Date() });
  }

  /**
   * Emits when an appointment is rescheduled
   */
  emitAppointmentRescheduled(appointmentId: string, newDate: Date): void {
    this.emit('appointment:rescheduled', { appointmentId, newDate, timestamp: new Date() });
  }

  /**
   * Emits when appointment reminder should be sent
   */
  emitAppointmentReminder(appointment: IAppointment): void {
    this.emit('appointment:reminder', { appointment, timestamp: new Date() });
  }
}

export const appointmentEventEmitter = new AppointmentEventEmitter();




