import mongoose, { Document, Schema } from 'mongoose';

export interface IHealthData extends Document {
  petId: mongoose.Types.ObjectId;
  deviceId?: mongoose.Types.ObjectId;
  temperature?: number;
  heartRate?: number;
  activityLevel?: number;
  sleepHours?: number;
  foodIntake?: number;
  waterIntake?: number;
  weight?: number;
  notes?: string;
  recordedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const HealthDataSchema: Schema = new Schema(
  {
    petId: {
      type: Schema.Types.ObjectId,
      ref: 'Pet',
      required: true,
    },
    deviceId: {
      type: Schema.Types.ObjectId,
      ref: 'Device',
    },
    temperature: {
      type: Number,
    },
    heartRate: {
      type: Number,
      min: 0,
    },
    activityLevel: {
      type: Number,
      min: 0,
      max: 100,
    },
    sleepHours: {
      type: Number,
      min: 0,
      max: 24,
    },
    foodIntake: {
      type: Number,
      min: 0,
    },
    waterIntake: {
      type: Number,
      min: 0,
    },
    weight: {
      type: Number,
      min: 0,
    },
    notes: {
      type: String,
      trim: true,
    },
    recordedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Index for efficient queries
HealthDataSchema.index({ petId: 1, recordedAt: -1 });

export default mongoose.model<IHealthData>('HealthData', HealthDataSchema);




