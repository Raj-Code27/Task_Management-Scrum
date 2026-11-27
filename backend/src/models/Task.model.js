import mongoose from 'mongoose';
import { TASK_STATUS, TASK_PRIORITY, SCRUM_STATUS, ISSUE_TYPE } from '../constants/index.js';

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Task title is required'],
      trim: true,
      minlength: [1, 'Title cannot be empty'],
      maxlength: [120, 'Title cannot exceed 120 characters'],
    },
    description: {
      type: String,
      trim: true,
      default: '',
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    status: {
      type: String,
      enum: {
        values: Object.values(TASK_STATUS),
        message: '{VALUE} is not a valid task status',
      },
      default: TASK_STATUS.PENDING,
      index: true,
    },
    priority: {
      type: String,
      enum: {
        values: Object.values(TASK_PRIORITY),
        message: '{VALUE} is not a valid task priority',
      },
      default: TASK_PRIORITY.MEDIUM,
      index: true,
    },
    // Scrum Fields
    issueType: {
      type: String,
      enum: Object.values(ISSUE_TYPE),
      default: ISSUE_TYPE.STORY,
      index: true,
    },
    storyPoints: {
      type: Number,
      enum: [0, 1, 2, 3, 5, 8, 13, 21],
      default: 1,
    },
    scrumStatus: {
      type: String,
      enum: Object.values(SCRUM_STATUS),
      default: SCRUM_STATUS.TODO,
      index: true,
    },
    sprint: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Sprint',
      default: null, // null means it's in the Product Backlog
      index: true,
    },
    dueDate: {
      type: Date,
      default: null,
      index: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Task must belong to a user'],
      index: true,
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

// Compound indexes for optimal queries by user
taskSchema.index({ user: 1, status: 1 });
taskSchema.index({ user: 1, priority: 1 });
taskSchema.index({ user: 1, sprint: 1 });
taskSchema.index({ user: 1, scrumStatus: 1 });
taskSchema.index({ user: 1, dueDate: 1 });
taskSchema.index({ user: 1, createdAt: -1 });

// Text index for title & description search
taskSchema.index({ title: 'text', description: 'text' });

export const Task = mongoose.model('Task', taskSchema);
