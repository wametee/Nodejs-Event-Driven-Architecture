import HealthData, { IHealthData } from '../models/HealthData';
import HealthAlert from '../models/HealthAlert';
import { healthEventEmitter } from '../events/HealthEventEmitter';
import Pet from '../models/Pet';

/**
 * HealthService - Event-driven health data management
 * 
 * This service demonstrates real-time health monitoring using events:
 * - Health data triggers events
 * - Events trigger alerts, analytics, and notifications
 * - Non-blocking asynchronous processing
 */
export class HealthService {
  /**
   * Record health data - emits 'health:dataReceived' event
   * This can be called from IoT devices or manual entry
   */
  async recordHealthData(data: {
    petId: string;
    deviceId?: string;
    temperature?: number;
    heartRate?: number;
    activityLevel?: number;
    sleepHours?: number;
    foodIntake?: number;
    waterIntake?: number;
    weight?: number;
    notes?: string;
    recordedAt?: Date;
  }): Promise<IHealthData> {
    const healthData = new HealthData(data);
    await healthData.save();

    // Emit event - this triggers listeners for alerts, analytics, etc.
    healthEventEmitter.emitHealthDataReceived(healthData);

    // Check for critical conditions (this is also event-driven)
    await this.checkCriticalConditions(healthData);

    return healthData;
  }

  /**
   * Check for critical health conditions - emits 'health:critical' event
   */
  private async checkCriticalConditions(healthData: IHealthData): Promise<void> {
    const pet = await Pet.findById(healthData.petId);
    if (!pet) return;

    let criticalDetected = false;
    let reason = '';

    // Check temperature (example thresholds)
    if (healthData.temperature !== undefined) {
      if (healthData.temperature > 103 || healthData.temperature < 99) {
        criticalDetected = true;
        reason = `Abnormal temperature: ${healthData.temperature}°F`;
      }
    }

    // Check heart rate (example thresholds)
    if (healthData.heartRate !== undefined) {
      const normalRange = this.getNormalHeartRateRange(pet.species);
      if (healthData.heartRate < normalRange.min || healthData.heartRate > normalRange.max) {
        criticalDetected = true;
        reason = `Abnormal heart rate: ${healthData.heartRate} bpm`;
      }
    }

    if (criticalDetected) {
      // Emit critical event - listeners can create alerts, send notifications
      healthEventEmitter.emitCriticalHealthDetected(
        healthData.petId.toString(),
        healthData,
        reason
      );

      // Create alert
      await this.createHealthAlert({
        petId: healthData.petId.toString(),
        type: 'critical',
        title: 'Critical Health Condition Detected',
        message: reason,
        healthDataId: healthData._id,
      });
    }
  }

  /**
   * Get normal heart rate range by species
   */
  private getNormalHeartRateRange(species: string): { min: number; max: number } {
    const ranges: Record<string, { min: number; max: number }> = {
      dog: { min: 60, max: 140 },
      cat: { min: 140, max: 220 },
      bird: { min: 200, max: 400 },
      rabbit: { min: 180, max: 350 },
      other: { min: 60, max: 200 },
    };
    return ranges[species] || ranges.other;
  }

  /**
   * Create health alert - emits 'health:alertCreated' event
   */
  async createHealthAlert(alertData: {
    petId: string;
    type: 'critical' | 'warning' | 'info';
    title: string;
    message: string;
    healthDataId?: string;
  }): Promise<void> {
    const alert = new HealthAlert(alertData);
    await alert.save();

    // Emit event - listeners can send push notifications, emails, etc.
    healthEventEmitter.emitHealthAlertCreated(alert);
  }

  /**
   * Get health data for a pet
   */
  async getHealthData(petId: string, limit: number = 100): Promise<IHealthData[]> {
    return HealthData.find({ petId })
      .sort({ recordedAt: -1 })
      .limit(limit)
      .populate('deviceId', 'name type');
  }

  /**
   * Get health alerts for a pet
   */
  async getHealthAlerts(petId: string, unreadOnly: boolean = false): Promise<any[]> {
    const query: any = { petId, isResolved: false };
    if (unreadOnly) {
      query.isRead = false;
    }
    return HealthAlert.find(query).sort({ createdAt: -1 });
  }

  /**
   * Mark alert as read
   */
  async markAlertAsRead(alertId: string, petId: string): Promise<void> {
    await HealthAlert.findOneAndUpdate(
      { _id: alertId, petId },
      { $set: { isRead: true } }
    );
  }

  /**
   * Resolve alert
   */
  async resolveAlert(alertId: string, petId: string): Promise<void> {
    await HealthAlert.findOneAndUpdate(
      { _id: alertId, petId },
      { $set: { isResolved: true, resolvedAt: new Date() } }
    );
  }

  /**
   * Simulate AI pattern detection - emits 'health:patternDetected' event
   * This would be called by AI analytics service
   */
  async detectHealthPattern(petId: string, pattern: string, confidence: number): Promise<void> {
    healthEventEmitter.emitHealthPatternDetected(petId, pattern, confidence);
  }

  /**
   * Generate health recommendation - emits 'health:recommendation' event
   * This would be called by AI analytics service
   */
  async generateRecommendation(
    petId: string,
    recommendation: string,
    priority: 'high' | 'medium' | 'low'
  ): Promise<void> {
    healthEventEmitter.emitHealthRecommendation(petId, recommendation, priority);
  }
}

export const healthService = new HealthService();




