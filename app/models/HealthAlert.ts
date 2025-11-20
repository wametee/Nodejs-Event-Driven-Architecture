import mongoose, { Document, Schema } from 'mongoose';

export interface IHealthAlert extends Document {
  petId: mongoose.Types.ObjectId;
  type: 'critical' | 'warning' | 'info';
  title: string;
  message: string;
  healthDataId?: mongoose.Types.ObjectId;
  isRead: boolean;
  isResolved: boolean;
  resolvedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const HealthAlertSchema: Schema = new Schema(
  {
    petId: {
      type: Schema.Types.ObjectId,
      ref: 'Pet',
      required: true,
    },
    type: {
      type: String,
      enum: ['critical', 'warning', 'info'],
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    message: {
      type: String,
      required: true,
      trim: true,
    },
    healthDataId: {
      type: Schema.Types.ObjectId,
      ref: 'HealthData',
    },
    isRead: {
      type: Boolean,
      default: false,
    },
    isResolved: {
      type: Boolean,
      default: false,
    },
    resolvedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model<IHealthAlert>('HealthAlert', HealthAlertSchema);




