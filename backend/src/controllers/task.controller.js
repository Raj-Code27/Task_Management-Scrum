import * as taskService from '../services/task.service.js';
import { sendResponse } from '../utils/apiResponse.util.js';
import { HTTP_STATUS } from '../constants/index.js';

export const createTask = async (req, res, next) => {
  try {
    const task = await taskService.createTask(req.user._id, req.body);
    return sendResponse(res, HTTP_STATUS.CREATED, 'Task created successfully', { task });
  } catch (error) {
    next(error);
  }
};

export const getTasks = async (req, res, next) => {
  try {
    const result = await taskService.getTasks(req.user._id, req.query);
    return sendResponse(res, HTTP_STATUS.OK, 'Tasks retrieved successfully', result.tasks, result.meta);
  } catch (error) {
    next(error);
  }
};

export const getTaskById = async (req, res, next) => {
  try {
    const task = await taskService.getTaskById(req.params.id, req.user._id);
    return sendResponse(res, HTTP_STATUS.OK, 'Task retrieved successfully', { task });
  } catch (error) {
    next(error);
  }
};

export const updateTask = async (req, res, next) => {
  try {
    const task = await taskService.updateTask(req.params.id, req.user._id, req.body);
    return sendResponse(res, HTTP_STATUS.OK, 'Task updated successfully', { task });
  } catch (error) {
    next(error);
  }
};

export const deleteTask = async (req, res, next) => {
  try {
    await taskService.deleteTask(req.params.id, req.user._id);
    return sendResponse(res, HTTP_STATUS.OK, 'Task deleted successfully');
  } catch (error) {
    next(error);
  }
};

export const completeTask = async (req, res, next) => {
  try {
    const task = await taskService.setTaskCompletion(req.params.id, req.user._id, true);
    return sendResponse(res, HTTP_STATUS.OK, 'Task marked as completed', { task });
  } catch (error) {
    next(error);
  }
};

export const reopenTask = async (req, res, next) => {
  try {
    const task = await taskService.setTaskCompletion(req.params.id, req.user._id, false);
    return sendResponse(res, HTTP_STATUS.OK, 'Task reopened', { task });
  } catch (error) {
    next(error);
  }
};

export const getStats = async (req, res, next) => {
  try {
    const stats = await taskService.getDashboardStats(req.user._id);
    return sendResponse(res, HTTP_STATUS.OK, 'Dashboard statistics retrieved successfully', { stats });
  } catch (error) {
    next(error);
  }
};
