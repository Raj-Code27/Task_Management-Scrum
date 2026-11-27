import express from 'express';
import * as userController from '../controllers/user.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { authorize } from '../middlewares/rbac.middleware.js';
import { USER_ROLES } from '../constants/index.js';

const router = express.Router();

router.use(authenticate);
router.use(authorize(USER_ROLES.ADMIN));

router.get('/users', userController.getAllUsers);
router.patch('/users/:id', userController.updateUserByAdmin);
router.delete('/users/:id', userController.deleteUserByAdmin);

export default router;

