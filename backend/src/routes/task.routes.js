import express from 'express';
import * as taskController from '../controllers/task.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import {
  createTaskSchema,
  updateTaskSchema,
  objectIdParamSchema,
  taskQuerySchema,
} from '../validators/task.validator.js';

const router = express.Router();

// All task routes require authentication
router.use(authenticate);

router.post('/', validate(createTaskSchema), taskController.createTask);
router.get('/', validate(taskQuerySchema), taskController.getTasks);
router.get('/stats', taskController.getStats);

router.get('/:id', validate(objectIdParamSchema), taskController.getTaskById);
router.patch('/:id', validate(updateTaskSchema), taskController.updateTask);
router.delete('/:id', validate(objectIdParamSchema), taskController.deleteTask);

router.patch('/:id/complete', validate(objectIdParamSchema), taskController.completeTask);
router.patch('/:id/reopen', validate(objectIdParamSchema), taskController.reopenTask);

export default router;
