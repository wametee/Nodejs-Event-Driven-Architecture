import mongoose, { Document, Schema } from 'mongoose';

export interface IPet extends Document {
  name: string;
  species: 'dog' | 'cat' | 'bird' | 'rabbit' | 'other';
  breed?: string;
  age: number;
  weight?: number;
  gender: 'male' | 'female' | 'unknown';
  ownerId: mongoose.Types.ObjectId;
  veterinarianId?: mongoose.Types.ObjectId;
  medicalHistory?: string[];
  allergies?: string[];
  medications?: string[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const PetSchema: Schema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    species: {
      type: String,
      enum: ['dog', 'cat', 'bird', 'rabbit', 'other'],
      required: true,
    },
    breed: {
      type: String,
      trim: true,
    },
    age: {
      type: Number,
      required: true,
      min: 0,
    },
    weight: {
      type: Number,
      min: 0,
    },
    gender: {
      type: String,
      enum: ['male', 'female', 'unknown'],
      default: 'unknown',
    },
    ownerId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    veterinarianId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
    medicalHistory: [String],
    allergies: [String],
    medications: [String],
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model<IPet>('Pet', PetSchema);


