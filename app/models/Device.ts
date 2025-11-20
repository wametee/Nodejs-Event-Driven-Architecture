import mongoose, { Document, Schema } from 'mongoose';

export interface IDevice extends Document {
  name: string;
  type: 'wearable' | 'feeder' | 'water_dispenser' | 'activity_tracker' | 'other';
  serialNumber: string;
  petId: mongoose.Types.ObjectId;
  ownerId: mongoose.Types.ObjectId;
  isPaired: boolean;
  isActive: boolean;
  lastSyncAt?: Date;
  batteryLevel?: number;
  firmwareVersion?: string;
  createdAt: Date;
  updatedAt: Date;
}

const DeviceSchema: Schema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    type: {
      type: String,
      enum: ['wearable', 'feeder', 'water_dispenser', 'activity_tracker', 'other'],
      required: true,
    },
    serialNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    petId: {
      type: Schema.Types.ObjectId,
      ref: 'Pet',
      required: true,
    },
    ownerId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    isPaired: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    lastSyncAt: {
      type: Date,
    },
    batteryLevel: {
      type: Number,
      min: 0,
      max: 100,
    },
    firmwareVersion: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model<IDevice>('Device', DeviceSchema);




