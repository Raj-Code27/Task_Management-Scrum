import mongoose from 'mongoose';
import { SPRINT_STATUS } from '../constants/index.js';

const sprintSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Sprint name is required'],
      trim: true,
      maxlength: [100, 'Sprint name cannot exceed 100 characters'],
    },
    goal: {
      type: String,
      trim: true,
      default: '',
      maxlength: [1000, 'Sprint goal cannot exceed 1000 characters'],
    },
    startDate: {
      type: Date,
      required: [true, 'Sprint start date is required'],
    },
    endDate: {
      type: Date,
      required: [true, 'Sprint end date is required'],
    },
    status: {
      type: String,
      enum: Object.values(SPRINT_STATUS),
      default: SPRINT_STATUS.PLANNED,
      index: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    retrospective: {
      whatWentWell: { type: String, default: '' },
      whatToImprove: { type: String, default: '' },
      actionItems: { type: String, default: '' },
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

sprintSchema.index({ user: 1, status: 1 });
sprintSchema.index({ user: 1, createdAt: -1 });

export const Sprint = mongoose.model('Sprint', sprintSchema);
