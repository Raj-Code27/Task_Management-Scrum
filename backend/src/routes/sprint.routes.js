import express from 'express';
import * as sprintController from '../controllers/sprint.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import {
  createSprintSchema,
  updateSprintSchema,
  moveTaskSprintSchema,
  updateScrumStatusSchema,
} from '../validators/sprint.validator.js';

const router = express.Router();

router.use(authenticate);

// Sprint CRUD & Flow
router.post('/', validate(createSprintSchema), sprintController.createSprint);
router.get('/', sprintController.getSprints);
router.get('/active', sprintController.getActiveSprint);
router.patch('/:id/start', sprintController.startSprint);
router.patch('/:id/complete', sprintController.completeSprint);
router.get('/:id/burndown', sprintController.getSprintBurndown);

// Backlog & Story Management
router.get('/backlog/items', sprintController.getBacklog);
router.patch('/tasks/:id/move', validate(moveTaskSprintSchema), sprintController.moveTaskSprint);
router.patch('/tasks/:id/status', validate(updateScrumStatusSchema), sprintController.updateScrumStatus);

export default router;
