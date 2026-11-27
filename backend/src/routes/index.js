import express from 'express';
import authRoutes from './auth.routes.js';
import userRoutes from './user.routes.js';
import adminRoutes from './admin.routes.js';
import taskRoutes from './task.routes.js';
import sprintRoutes from './sprint.routes.js';

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/admin', adminRoutes);
router.use('/tasks', taskRoutes);
router.use('/sprints', sprintRoutes);

export default router;


