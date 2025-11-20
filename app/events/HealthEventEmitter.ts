import { EventEmitter } from 'events';
import { IHealthData, IHealthAlert } from '../models/HealthData';

/**
 * HealthEventEmitter - Handles health data and monitoring events
 * 
 * This demonstrates event-driven architecture for real-time health monitoring:
 * - Health data received from IoT devices triggers events
 * - Multiple listeners can react (alerts, analytics, notifications)
 * - Asynchronous processing prevents blocking
 */
class HealthEventEmitter extends EventEmitter {
  constructor() {
    super();
    this.setMaxListeners(30); // Many listeners for health monitoring
  }

  /**
   * Emits when new health data is received (from IoT device or manual entry)
   */
  emitHealthDataReceived(healthData: IHealthData): void {
    this.emit('health:dataReceived', { healthData, timestamp: new Date() });
  }

  /**
   * Emits when health data indicates a critical condition
   */
  emitCriticalHealthDetected(petId: string, healthData: IHealthData, reason: string): void {
    this.emit('health:critical', { petId, healthData, reason, timestamp: new Date() });
  }

  /**
   * Emits when a health alert is created
   */
  emitHealthAlertCreated(alert: IHealthAlert): void {
    this.emit('health:alertCreated', { alert, timestamp: new Date() });
  }

  /**
   * Emits when health data is synchronized from a device
   */
  emitHealthDataSynced(deviceId: string, dataCount: number): void {
    this.emit('health:dataSynced', { deviceId, dataCount, timestamp: new Date() });
  }

  /**
   * Emits when health pattern is detected (for AI analytics)
   */
  emitHealthPatternDetected(petId: string, pattern: string, confidence: number): void {
    this.emit('health:patternDetected', { petId, pattern, confidence, timestamp: new Date() });
  }

  /**
   * Emits when predictive health model generates a recommendation
   */
  emitHealthRecommendation(petId: string, recommendation: string, priority: 'high' | 'medium' | 'low'): void {
    this.emit('health:recommendation', { petId, recommendation, priority, timestamp: new Date() });
  }
}

export const healthEventEmitter = new HealthEventEmitter();




