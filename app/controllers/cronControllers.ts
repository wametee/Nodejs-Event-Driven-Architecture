import Appointment from '../models/Appointment';
import HealthData from '../models/HealthData';
import HealthAlert from '../models/HealthAlert';
import Device from '../models/Device';
import { appointmentEventEmitter } from '../events/AppointmentEventEmitter';
import { healthEventEmitter } from '../events/HealthEventEmitter';
import { iotEventEmitter } from '../events/IoTEventEmitter';

/**
 * Cron Job Controllers - Scheduled tasks for PetSmart
 * 
 * These functions run on a schedule using node-cron:
 * - Appointment reminders
 * - Health data analysis
 * - Device status checks
 * - Health pattern detection
 */

/**
 * Send appointment reminders
 * Runs every hour to check for upcoming appointments
 */
export const sendAppointmentReminders = async (): Promise<void> => {
  try {
    const now = new Date();
    const oneHourFromNow = new Date(now.getTime() + 60 * 60 * 1000);
    const twoHoursFromNow = new Date(now.getTime() + 2 * 60 * 60 * 1000);

    // Find appointments scheduled between 1-2 hours from now
    const upcomingAppointments = await Appointment.find({
      status: 'scheduled',
      scheduledAt: {
        $gte: oneHourFromNow,
        $lte: twoHoursFromNow,
      },
    })
      .populate('petId', 'name')
      .populate('ownerId', 'firstName lastName email')
      .populate('veterinarianId', 'firstName lastName email');

    for (const appointment of upcomingAppointments) {
      // Emit reminder event - listeners will handle notifications
      appointmentEventEmitter.emitAppointmentReminder(appointment);
    }

    console.log(`📅 Appointment reminders processed: ${upcomingAppointments.length}`);
  } catch (error) {
    console.error('Error sending appointment reminders:', error);
    throw error;
  }
};

/**
 * Analyze health data for patterns
 * Runs every hour to detect health patterns
 */
export const analyzeHealthPatterns = async (): Promise<void> => {
  try {
    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);

    // Get all active pets
    const pets = await HealthData.distinct('petId', {
      recordedAt: { $gte: oneDayAgo },
    });

    for (const petId of pets) {
      // Get recent health data for this pet
      const recentData = await HealthData.find({
        petId,
        recordedAt: { $gte: oneDayAgo },
      }).sort({ recordedAt: -1 });

      if (recentData.length < 5) continue; // Need at least 5 data points

      // Analyze patterns (simplified example)
      const avgHeartRate = recentData.reduce((sum, d) => sum + (d.heartRate || 0), 0) / recentData.length;
      const avgActivity = recentData.reduce((sum, d) => sum + (d.activityLevel || 0), 0) / recentData.length;

      // Detect low activity pattern
      if (avgActivity < 30) {
        healthEventEmitter.emitHealthPatternDetected(
          petId.toString(),
          'Low activity level detected',
          85
        );
        healthEventEmitter.emitHealthRecommendation(
          petId.toString(),
          'Consider increasing daily exercise. Low activity may indicate health issues.',
          'medium'
        );
      }

      // Detect irregular heart rate pattern
      if (avgHeartRate > 180 || avgHeartRate < 60) {
        healthEventEmitter.emitHealthPatternDetected(
          petId.toString(),
          'Irregular heart rate pattern detected',
          90
        );
        healthEventEmitter.emitHealthRecommendation(
          petId.toString(),
          'Heart rate outside normal range. Please consult with veterinarian.',
          'high'
        );
      }
    }

    console.log(`🧠 Health pattern analysis completed for ${pets.length} pets`);
  } catch (error) {
    console.error('Error analyzing health patterns:', error);
    throw error;
  }
};

/**
 * Check device connectivity and battery status
 * Runs every 30 minutes to monitor IoT devices
 */
export const checkDeviceStatus = async (): Promise<void> => {
  try {
    const devices = await Device.find({ isPaired: true, isActive: true });

    for (const device of devices) {
      // Check if device hasn't synced in last 2 hours
      const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000);
      if (device.lastSyncAt && device.lastSyncAt < twoHoursAgo) {
        iotEventEmitter.emitDeviceDisconnected(
          device._id.toString(),
          'No data received in last 2 hours'
        );
      }

      // Check battery level
      if (device.batteryLevel !== undefined && device.batteryLevel < 20) {
        iotEventEmitter.emitDeviceBatteryLow(device._id.toString(), device.batteryLevel);
      }
    }

    console.log(`🔌 Device status check completed for ${devices.length} devices`);
  } catch (error) {
    console.error('Error checking device status:', error);
    throw error;
  }
};

/**
 * Clean up old health alerts
 * Runs daily to resolve old alerts
 */
export const cleanupOldAlerts = async (): Promise<void> => {
  try {
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

    const result = await HealthAlert.updateMany(
      {
        isResolved: false,
        createdAt: { $lt: thirtyDaysAgo },
        type: { $ne: 'critical' }, // Don't auto-resolve critical alerts
      },
      {
        $set: {
          isResolved: true,
          resolvedAt: new Date(),
        },
      }
    );

    console.log(`🧹 Cleaned up ${result.modifiedCount} old health alerts`);
  } catch (error) {
    console.error('Error cleaning up old alerts:', error);
    throw error;
  }
};

