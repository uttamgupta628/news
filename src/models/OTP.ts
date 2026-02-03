// src/models/OTP.ts
import mongoose, { Document, Schema } from 'mongoose';

export interface IOTP extends Document {
  email: string;
  otp: string;           // hashed OTP
  expiresAt: Date;
  attempts: number;      // how many wrong tries
  used: boolean;
}

const OTPSchema: Schema = new Schema(
  {
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    otp: {
      type: String,
      required: true,
    },
    expiresAt: {
      type: Date,
      required: true,
    },
    attempts: {
      type: Number,
      default: 0,
    },
    used: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

// Auto-delete document after it expires (TTL index – 1 hour safety margin)
OTPSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 3600 });

// Only one active OTP per email at a time
OTPSchema.index({ email: 1 }, { unique: true });

export default mongoose.model<IOTP>('OTP', OTPSchema);