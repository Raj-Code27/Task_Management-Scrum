import * as sprintService from '../services/sprint.service.js';
import { sendResponse } from '../utils/apiResponse.util.js';
import { HTTP_STATUS } from '../constants/index.js';

export const createSprint = async (req, res, next) => {
  try {
    const sprint = await sprintService.createSprint(req.user._id, req.body);
    return sendResponse(res, HTTP_STATUS.CREATED, 'Sprint created successfully', { sprint });
  } catch (error) {
    next(error);
  }
};

export const getSprints = async (req, res, next) => {
  try {
    const sprints = await sprintService.getSprints(req.user._id);
    return sendResponse(res, HTTP_STATUS.OK, 'Sprints retrieved successfully', { sprints });
  } catch (error) {
    next(error);
  }
};

export const getActiveSprint = async (req, res, next) => {
  try {
    const active = await sprintService.getActiveSprint(req.user._id);
    return sendResponse(res, HTTP_STATUS.OK, 'Active sprint retrieved', active);
  } catch (error) {
    next(error);
  }
};

export const startSprint = async (req, res, next) => {
  try {
    const sprint = await sprintService.startSprint(req.params.id, req.user._id);
    return sendResponse(res, HTTP_STATUS.OK, 'Sprint started successfully', { sprint });
  } catch (error) {
    next(error);
  }
};

export const completeSprint = async (req, res, next) => {
  try {
    const sprint = await sprintService.completeSprint(
      req.params.id,
      req.user._id,
      req.body.retrospective
    );
    return sendResponse(res, HTTP_STATUS.OK, 'Sprint completed successfully', { sprint });
  } catch (error) {
    next(error);
  }
};

export const getBacklog = async (req, res, next) => {
  try {
    const backlog = await sprintService.getBacklog(req.user._id);
    return sendResponse(res, HTTP_STATUS.OK, 'Product backlog retrieved', backlog);
  } catch (error) {
    next(error);
  }
};

export const moveTaskSprint = async (req, res, next) => {
  try {
    const task = await sprintService.moveTaskSprint(
      req.params.id,
      req.user._id,
      req.body.sprintId
    );
    return sendResponse(res, HTTP_STATUS.OK, 'Task moved successfully', { task });
  } catch (error) {
    next(error);
  }
};

export const updateScrumStatus = async (req, res, next) => {
  try {
    const task = await sprintService.updateScrumStatus(
      req.params.id,
      req.user._id,
      req.body.scrumStatus
    );
    return sendResponse(res, HTTP_STATUS.OK, 'Scrum status updated', { task });
  } catch (error) {
    next(error);
  }
};

export const getSprintBurndown = async (req, res, next) => {
  try {
    const analytics = await sprintService.getSprintBurndown(req.params.id, req.user._id);
    return sendResponse(res, HTTP_STATUS.OK, 'Sprint metrics retrieved', analytics);
  } catch (error) {
    next(error);
  }
};
