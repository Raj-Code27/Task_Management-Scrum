import { z } from 'zod';
import { SPRINT_STATUS, SCRUM_STATUS, ISSUE_TYPE } from '../constants/index.js';

const objectIdRegex = /^[0-9a-fA-F]{24}$/;

export const createSprintSchema = z.object({
  body: z.object({
    name: z.string().trim().min(1, 'Sprint name is required').max(100),
    goal: z.string().trim().max(1000).optional().default(''),
    startDate: z.string().datetime({ offset: true }).or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)),
    endDate: z.string().datetime({ offset: true }).or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)),
  }),
});

export const updateSprintSchema = z.object({
  params: z.object({
    id: z.string().regex(objectIdRegex, 'Invalid sprint ID'),
  }),
  body: z.object({
    name: z.string().trim().min(1).max(100).optional(),
    goal: z.string().trim().max(1000).optional(),
    startDate: z.string().optional(),
    endDate: z.string().optional(),
    retrospective: z
      .object({
        whatWentWell: z.string().optional(),
        whatToImprove: z.string().optional(),
        actionItems: z.string().optional(),
      })
      .optional(),
  }),
});

export const moveTaskSprintSchema = z.object({
  params: z.object({
    id: z.string().regex(objectIdRegex, 'Invalid task ID'),
  }),
  body: z.object({
    sprintId: z.string().regex(objectIdRegex, 'Invalid sprint ID').nullable(),
  }),
});

export const updateScrumStatusSchema = z.object({
  params: z.object({
    id: z.string().regex(objectIdRegex, 'Invalid task ID'),
  }),
  body: z.object({
    scrumStatus: z.enum(Object.values(SCRUM_STATUS)),
  }),
});
