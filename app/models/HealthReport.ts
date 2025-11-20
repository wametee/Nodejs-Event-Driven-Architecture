import mongoose, { Document, Schema } from 'mongoose';

export interface IHealthReport extends Document {
  petId: mongoose.Types.ObjectId;
  veterinarianId: mongoose.Types.ObjectId;
  appointmentId?: mongoose.Types.ObjectId;
  diagnosis?: string;
  recommendations?: string;
  medications?: Array<{
    name: string;
    dosage: string;
    frequency: string;
    duration: string;
  }>;
  followUpDate?: Date;
  attachments?: string[];
  isShared: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const HealthReportSchema: Schema = new Schema(
  {
    petId: {
      type: Schema.Types.ObjectId,
      ref: 'Pet',
      required: true,
    },
    veterinarianId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    appointmentId: {
      type: Schema.Types.ObjectId,
      ref: 'Appointment',
    },
    diagnosis: {
      type: String,
      trim: true,
    },
    recommendations: {
      type: String,
      trim: true,
    },
    medications: [
      {
        name: String,
        dosage: String,
        frequency: String,
        duration: String,
      },
    ],
    followUpDate: {
      type: Date,
    },
    attachments: [String],
    isShared: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model<IHealthReport>('HealthReport', HealthReportSchema);




