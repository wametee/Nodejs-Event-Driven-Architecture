import { EventEmitter } from 'events';
import { IDevice } from '../models/Device';

/**
 * IoTEventEmitter - Handles IoT device events
 * 
 * Event-driven architecture for IoT integration:
 * - Device events trigger real-time responses
 * - Non-blocking I/O for device communication
 * - Scalable event handling for multiple devices
 */
class IoTEventEmitter extends EventEmitter {
  constructor() {
    super();
    this.setMaxListeners(50); // Many devices can be connected
  }

  /**
   * Emits when a device is successfully paired
   */
  emitDevicePaired(device: IDevice): void {
    this.emit('iot:devicePaired', { device, timestamp: new Date() });
  }

  /**
   * Emits when a device is unpaired
   */
  emitDeviceUnpaired(deviceId: string): void {
    this.emit('iot:deviceUnpaired', { deviceId, timestamp: new Date() });
  }

  /**
   * Emits when device data is received
   */
  emitDeviceDataReceived(deviceId: string, data: any): void {
    this.emit('iot:dataReceived', { deviceId, data, timestamp: new Date() });
  }

  /**
   * Emits when device connection is lost
   */
  emitDeviceDisconnected(deviceId: string, reason?: string): void {
    this.emit('iot:deviceDisconnected', { deviceId, reason, timestamp: new Date() });
  }

  /**
   * Emits when device reconnects
   */
  emitDeviceReconnected(deviceId: string): void {
    this.emit('iot:deviceReconnected', { deviceId, timestamp: new Date() });
  }

  /**
   * Emits when device battery is low
   */
  emitDeviceBatteryLow(deviceId: string, batteryLevel: number): void {
    this.emit('iot:batteryLow', { deviceId, batteryLevel, timestamp: new Date() });
  }

  /**
   * Emits when device synchronization completes
   */
  emitDeviceSyncComplete(deviceId: string, recordsSynced: number): void {
    this.emit('iot:syncComplete', { deviceId, recordsSynced, timestamp: new Date() });
  }
}

export const iotEventEmitter = new IoTEventEmitter();




