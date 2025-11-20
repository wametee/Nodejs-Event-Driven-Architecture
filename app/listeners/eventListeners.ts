/**
 * Event Listeners - Demonstrates event-driven architecture
 * 
 * This file shows how to listen to events and react to them.
 * In Node.js event-driven architecture:
 * - Listeners are registered using .on() method
 * - Multiple listeners can react to the same event
 * - Event processing is asynchronous and non-blocking
 * - This enables modular, scalable architecture
 */

import { authEventEmitter } from '../events/AuthEventEmitter';
import { healthEventEmitter } from '../events/HealthEventEmitter';
import { iotEventEmitter } from '../events/IoTEventEmitter';
import { petEventEmitter } from '../events/PetEventEmitter';
import { appointmentEventEmitter } from '../events/AppointmentEventEmitter';

/**
 * Initialize all event listeners
 * This demonstrates the event-driven pattern where:
 * 1. Events are emitted by services
 * 2. Listeners react to events asynchronously
 * 3. Multiple listeners can handle the same event
 */
export function initializeEventListeners(): void {
  console.log('📡 Initializing Event Listeners...');

  // ============ AUTH EVENT LISTENERS ============
  
  // Listen for user registration
  authEventEmitter.on('user:registered', (data) => {
    console.log(`✅ User Registered Event: ${data.user.email} at ${data.timestamp}`);
    // In production: Send welcome email, create default settings, etc.
  });

  // Listen for user login
  authEventEmitter.on('user:loggedIn', (data) => {
    console.log(`🔐 User Logged In: ${data.user.email} from IP: ${data.ipAddress}`);
    // In production: Log security event, update last login time, etc.
  });

  // Listen for authentication failures
  authEventEmitter.on('auth:failed', (data) => {
    console.log(`⚠️ Auth Failed: ${data.email} - Reason: ${data.reason}`);
    // In production: Log security event, implement rate limiting, etc.
  });

  // Listen for profile updates
  authEventEmitter.on('profile:updated', (data) => {
    console.log(`📝 Profile Updated: User ${data.userId}`);
    // In production: Send confirmation email, update cache, etc.
  });

  // ============ PET EVENT LISTENERS ============
  
  // Listen for pet registration
  petEventEmitter.on('pet:registered', (data) => {
    console.log(`🐾 Pet Registered: ${data.pet.name} (${data.pet.species})`);
    // In production: Send welcome notification, create default health profile, etc.
  });

  // Listen for pet updates
  petEventEmitter.on('pet:updated', (data) => {
    console.log(`🔄 Pet Updated: ${data.petId}`);
    // In production: Update analytics, notify veterinarian, etc.
  });

  // Listen for pet-veterinarian assignment
  petEventEmitter.on('pet:assignedToVet', (data) => {
    console.log(`👨‍⚕️ Pet Assigned to Vet: Pet ${data.petId} -> Vet ${data.veterinarianId}`);
    // In production: Notify veterinarian, send introduction email, etc.
  });

  // ============ HEALTH EVENT LISTENERS ============
  
  // Listen for health data received
  healthEventEmitter.on('health:dataReceived', (data) => {
    console.log(`📊 Health Data Received: Pet ${data.healthData.petId} at ${data.timestamp}`);
    // In production: Trigger analytics, update dashboards, etc.
  });

  // Listen for critical health conditions
  healthEventEmitter.on('health:critical', (data) => {
    console.log(`🚨 CRITICAL HEALTH ALERT: Pet ${data.petId} - ${data.reason}`);
    // In production: Send urgent notifications, alert veterinarian, etc.
  });

  // Listen for health alerts created
  healthEventEmitter.on('health:alertCreated', (data) => {
    console.log(`⚠️ Health Alert Created: ${data.alert.title} for Pet ${data.alert.petId}`);
    // In production: Send push notification, email, SMS, etc.
  });

  // Listen for health data synchronization
  healthEventEmitter.on('health:dataSynced', (data) => {
    console.log(`🔄 Health Data Synced: Device ${data.deviceId} - ${data.dataCount} records`);
    // In production: Update analytics, trigger AI processing, etc.
  });

  // Listen for health pattern detection (AI Analytics)
  healthEventEmitter.on('health:patternDetected', (data) => {
    console.log(`🧠 Health Pattern Detected: Pet ${data.petId} - Pattern: ${data.pattern} (Confidence: ${data.confidence}%)`);
    // In production: Store pattern, generate insights, notify user, etc.
  });

  // Listen for health recommendations (AI Analytics)
  healthEventEmitter.on('health:recommendation', (data) => {
    console.log(`💡 Health Recommendation: Pet ${data.petId} - ${data.recommendation} (Priority: ${data.priority})`);
    // In production: Create recommendation record, notify user, etc.
  });

  // ============ IoT EVENT LISTENERS ============
  
  // Listen for device pairing
  iotEventEmitter.on('iot:devicePaired', (data) => {
    console.log(`🔌 Device Paired: ${data.device.name} (${data.device.type}) - Serial: ${data.device.serialNumber}`);
    // In production: Initialize device, send pairing confirmation, etc.
  });

  // Listen for device unpaired
  iotEventEmitter.on('iot:deviceUnpaired', (data) => {
    console.log(`🔌 Device Unpaired: ${data.deviceId}`);
    // In production: Clean up device data, notify user, etc.
  });

  // Listen for device data received
  iotEventEmitter.on('iot:dataReceived', (data) => {
    console.log(`📡 Device Data Received: Device ${data.deviceId} at ${data.timestamp}`);
    // In production: Process data, trigger health analysis, etc.
  });

  // Listen for device disconnection
  iotEventEmitter.on('iot:deviceDisconnected', (data) => {
    console.log(`⚠️ Device Disconnected: ${data.deviceId} - Reason: ${data.reason || 'Unknown'}`);
    // In production: Send alert, attempt reconnection, etc.
  });

  // Listen for device reconnection
  iotEventEmitter.on('iot:deviceReconnected', (data) => {
    console.log(`✅ Device Reconnected: ${data.deviceId}`);
    // In production: Sync missed data, send confirmation, etc.
  });

  // Listen for low battery
  iotEventEmitter.on('iot:batteryLow', (data) => {
    console.log(`🔋 Battery Low: Device ${data.deviceId} - ${data.batteryLevel}%`);
    // In production: Send notification, schedule replacement reminder, etc.
  });

  // Listen for device sync complete
  iotEventEmitter.on('iot:syncComplete', (data) => {
    console.log(`✅ Device Sync Complete: Device ${data.deviceId} - ${data.recordsSynced} records`);
    // In production: Update sync status, trigger analytics, etc.
  });

  // ============ APPOINTMENT EVENT LISTENERS ============
  
  // Listen for appointment scheduled
  appointmentEventEmitter.on('appointment:scheduled', (data) => {
    console.log(`📅 Appointment Scheduled: Pet ${data.appointment.petId} with Vet ${data.appointment.veterinarianId} at ${data.appointment.scheduledAt}`);
    // In production: Send confirmation emails, calendar invites, reminders, etc.
  });

  // Listen for appointment completed
  appointmentEventEmitter.on('appointment:completed', (data) => {
    console.log(`✅ Appointment Completed: ${data.appointmentId}`);
    // In production: Generate report, send follow-up, request feedback, etc.
  });

  // Listen for appointment cancelled
  appointmentEventEmitter.on('appointment:cancelled', (data) => {
    console.log(`❌ Appointment Cancelled: ${data.appointmentId} - Reason: ${data.reason || 'Not provided'}`);
    // In production: Send cancellation confirmation, free up slot, etc.
  });

  // Listen for appointment rescheduled
  appointmentEventEmitter.on('appointment:rescheduled', (data) => {
    console.log(`🔄 Appointment Rescheduled: ${data.appointmentId} to ${data.newDate}`);
    // In production: Send confirmation, update calendar, etc.
  });

  // Listen for appointment reminder
  appointmentEventEmitter.on('appointment:reminder', (data) => {
    console.log(`⏰ Appointment Reminder: Pet ${data.appointment.petId} - Scheduled: ${data.appointment.scheduledAt}`);
    // In production: Send reminder notification, email, SMS, etc.
  });

  console.log('✅ All Event Listeners Initialized');
}

/**
 * This demonstrates the power of event-driven architecture:
 * 
 * 1. DECOUPLING: Services emit events without knowing who listens
 * 2. SCALABILITY: Multiple listeners can handle the same event
 * 3. ASYNCHRONOUS: Events are processed non-blocking
 * 4. MODULARITY: Each listener handles a specific concern
 * 5. FLEXIBILITY: Easy to add/remove listeners without changing emitters
 */




