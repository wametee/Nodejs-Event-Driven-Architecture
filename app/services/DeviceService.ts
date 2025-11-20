import Device, { IDevice } from '../models/Device';
import { iotEventEmitter } from '../events/IoTEventEmitter';
import { healthEventEmitter } from '../events/HealthEventEmitter';
import HealthData from '../models/HealthData';

/**
 * DeviceService - Event-driven IoT device management
 * 
 * Demonstrates event-driven architecture for IoT integration:
 * - Device pairing/unpairing triggers events
 * - Data reception triggers health data processing
 * - Non-blocking I/O for device communication
 */
export class DeviceService {
  /**
   * Pair a device - emits 'iot:devicePaired' event
   */
  async pairDevice(deviceData: {
    name: string;
    type: 'wearable' | 'feeder' | 'water_dispenser' | 'activity_tracker' | 'other';
    serialNumber: string;
    petId: string;
    ownerId: string;
    firmwareVersion?: string;
  }): Promise<IDevice> {
    // Check if device already exists
    const existingDevice = await Device.findOne({ serialNumber: deviceData.serialNumber });
    if (existingDevice) {
      throw new Error('Device with this serial number already exists');
    }

    const device = new Device({
      ...deviceData,
      isPaired: true,
      isActive: true,
    });

    await device.save();

    // Emit event - listeners can send confirmation, initialize device, etc.
    iotEventEmitter.emitDevicePaired(device);

    return device;
  }

  /**
   * Unpair a device - emits 'iot:deviceUnpaired' event
   */
  async unpairDevice(deviceId: string, ownerId: string): Promise<void> {
    const device = await Device.findOneAndUpdate(
      { _id: deviceId, ownerId },
      { $set: { isPaired: false, isActive: false } },
      { new: true }
    );

    if (!device) {
      throw new Error('Device not found');
    }

    // Emit event
    iotEventEmitter.emitDeviceUnpaired(deviceId);
  }

  /**
   * Receive data from IoT device - emits 'iot:dataReceived' event
   * This simulates real-time data streaming from devices
   */
  async receiveDeviceData(deviceId: string, data: {
    temperature?: number;
    heartRate?: number;
    activityLevel?: number;
    sleepHours?: number;
    foodIntake?: number;
    waterIntake?: number;
    weight?: number;
    batteryLevel?: number;
  }): Promise<void> {
    const device = await Device.findById(deviceId);
    if (!device || !device.isPaired) {
      throw new Error('Device not found or not paired');
    }

    // Update device battery level if provided
    if (data.batteryLevel !== undefined) {
      device.batteryLevel = data.batteryLevel;
      device.lastSyncAt = new Date();
      await device.save();

      // Check for low battery
      if (data.batteryLevel < 20) {
        iotEventEmitter.emitDeviceBatteryLow(deviceId, data.batteryLevel);
      }
    }

    // Emit data received event
    iotEventEmitter.emitDeviceDataReceived(deviceId, data);

    // Create health data record (this will trigger health events)
    const healthData = new HealthData({
      petId: device.petId,
      deviceId: device._id,
      ...data,
      recordedAt: new Date(),
    });

    await healthData.save();

    // This will trigger health:dataReceived event
    healthEventEmitter.emitHealthDataReceived(healthData);
  }

  /**
   * Synchronize device data - emits 'iot:syncComplete' event
   */
  async syncDeviceData(deviceId: string, dataArray: any[]): Promise<number> {
    const device = await Device.findById(deviceId);
    if (!device || !device.isPaired) {
      throw new Error('Device not found or not paired');
    }

    let syncedCount = 0;

    // Process data asynchronously (non-blocking)
    for (const data of dataArray) {
      await this.receiveDeviceData(deviceId, data);
      syncedCount++;
    }

    // Update last sync time
    device.lastSyncAt = new Date();
    await device.save();

    // Emit sync complete event
    iotEventEmitter.emitDeviceSyncComplete(deviceId, syncedCount);

    // Emit health data synced event
    healthEventEmitter.emitHealthDataSynced(deviceId, syncedCount);

    return syncedCount;
  }

  /**
   * Get devices for a pet
   */
  async getDevicesByPet(petId: string, ownerId: string): Promise<IDevice[]> {
    return Device.find({ petId, ownerId, isActive: true });
  }

  /**
   * Get device by ID
   */
  async getDeviceById(deviceId: string, ownerId: string): Promise<IDevice | null> {
    return Device.findOne({ _id: deviceId, ownerId, isActive: true });
  }

  /**
   * Update device information
   */
  async updateDevice(deviceId: string, ownerId: string, updates: Partial<IDevice>): Promise<IDevice> {
    const device = await Device.findOneAndUpdate(
      { _id: deviceId, ownerId },
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!device) {
      throw new Error('Device not found');
    }

    return device;
  }

  /**
   * Handle device disconnection - emits 'iot:deviceDisconnected' event
   */
  async handleDisconnection(deviceId: string, reason?: string): Promise<void> {
    iotEventEmitter.emitDeviceDisconnected(deviceId, reason);
  }

  /**
   * Handle device reconnection - emits 'iot:deviceReconnected' event
   */
  async handleReconnection(deviceId: string): Promise<void> {
    const device = await Device.findById(deviceId);
    if (device) {
      device.lastSyncAt = new Date();
      await device.save();
      iotEventEmitter.emitDeviceReconnected(deviceId);
    }
  }
}

export const deviceService = new DeviceService();




