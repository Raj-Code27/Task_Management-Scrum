import { z } from 'zod';
import mongoose from 'mongoose';
import { TASK_STATUS, TASK_PRIORITY, SCRUM_STATUS, ISSUE_TYPE } from '../constants/index.js';

const objectIdRegex = /^[0-9a-fA-F]{24}$/;

export const objectIdParamSchema = z.object({
  params: z.object({
    id: z.string().regex(objectIdRegex, 'Invalid task ID format. Must be a 24-character hex ObjectId'),
  }),
});

export const createTaskSchema = z.object({
  body: z.object({
    title: z.string().trim().min(1, 'Title cannot be empty').max(120, 'Title cannot exceed 120 characters'),
    description: z.string().trim().max(2000, 'Description cannot exceed 2000 characters').optional().default(''),
    status: z.enum(Object.values(TASK_STATUS)).optional().default(TASK_STATUS.PENDING),
    priority: z.enum(Object.values(TASK_PRIORITY)).optional().default(TASK_PRIORITY.MEDIUM),
    issueType: z.enum(Object.values(ISSUE_TYPE)).optional().default(ISSUE_TYPE.STORY),
    storyPoints: z.union([z.number(), z.string().transform((v) => parseInt(v, 10))]).optional().default(1),
    scrumStatus: z.enum(Object.values(SCRUM_STATUS)).optional().default(SCRUM_STATUS.TODO),
    sprint: z.string().regex(objectIdRegex, 'Invalid sprint ID').optional().nullable(),
    dueDate: z
      .string()
      .datetime({ offset: true, message: 'Invalid ISO date string' })
      .or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format'))
      .optional()
      .nullable(),
  }),
});

export const updateTaskSchema = z.object({
  params: z.object({
    id: z.string().regex(objectIdRegex, 'Invalid task ID format'),
  }),
  body: z.object({
    title: z.string().trim().min(1, 'Title cannot be empty').max(120).optional(),
    description: z.string().trim().max(2000).optional(),
    status: z.enum(Object.values(TASK_STATUS)).optional(),
    priority: z.enum(Object.values(TASK_PRIORITY)).optional(),
    dueDate: z.string().optional().nullable(),
  }),
});

export const taskQuerySchema = z.object({
  query: z.object({
    search: z.string().trim().optional(),
    status: z.enum(Object.values(TASK_STATUS)).optional(),
    priority: z.enum(Object.values(TASK_PRIORITY)).optional(),
    dueBefore: z.string().optional(),
    dueAfter: z.string().optional(),
    sortBy: z.enum(['createdAt', 'dueDate', 'priority', 'title']).optional().default('createdAt'),
    order: z.enum(['asc', 'desc']).optional().default('desc'),
    page: z
      .union([z.string(), z.number()])
      .optional()
      .default(1)
      .transform((v) => Math.max(1, parseInt(`${v}`, 10) || 1)),
    limit: z
      .union([z.string(), z.number()])
      .optional()
      .default(10)
      .transform((v) => Math.min(50, Math.max(1, parseInt(`${v}`, 10) || 10))),
  }),
});
