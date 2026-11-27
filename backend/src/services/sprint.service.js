import mongoose from 'mongoose';
import { Sprint } from '../models/Sprint.model.js';
import { Task } from '../models/Task.model.js';
import { BadRequestError, NotFoundError } from '../errors/index.js';
import { SPRINT_STATUS, SCRUM_STATUS, TASK_STATUS } from '../constants/index.js';

export const createSprint = async (userId, data) => {
  const sprint = await Sprint.create({
    ...data,
    user: userId,
  });
  return sprint;
};

export const getSprints = async (userId) => {
  const userObjectId = new mongoose.Types.ObjectId(userId);

  // Aggregate sprints along with task metrics and total story points
  const sprints = await Sprint.aggregate([
    { $match: { user: userObjectId } },
    { $sort: { createdAt: -1 } },
    {
      $lookup: {
        from: 'tasks',
        localField: '_id',
        foreignField: 'sprint',
        as: 'tasks',
      },
    },
    {
      $project: {
        name: 1,
        goal: 1,
        startDate: 1,
        endDate: 1,
        status: 1,
        retrospective: 1,
        createdAt: 1,
        taskCount: { $size: '$tasks' },
        totalStoryPoints: { $sum: '$tasks.storyPoints' },
        completedStoryPoints: {
          $sum: {
            $map: {
              input: {
                $filter: {
                  input: '$tasks',
                  as: 'task',
                  cond: { $eq: ['$$task.scrumStatus', SCRUM_STATUS.DONE] },
                },
              },
              as: 'doneTask',
              in: '$$doneTask.storyPoints',
            },
          },
        },
      },
    },
  ]);

  return sprints;
};

export const getActiveSprint = async (userId) => {
  const sprint = await Sprint.findOne({
    user: userId,
    status: SPRINT_STATUS.ACTIVE,
  });

  if (!sprint) {
    return null;
  }

  // Get all tasks in this active sprint
  const tasks = await Task.find({
    user: userId,
    sprint: sprint._id,
  }).sort({ createdAt: -1 });

  return { sprint, tasks };
};

export const startSprint = async (sprintId, userId) => {
  // Rule: Only ONE sprint can be active at a time
  const existingActive = await Sprint.findOne({
    user: userId,
    status: SPRINT_STATUS.ACTIVE,
  });

  if (existingActive) {
    throw new BadRequestError(
      `Cannot start sprint. Sprint "${existingActive.name}" is already active. Complete it first.`
    );
  }

  const sprint = await Sprint.findOneAndUpdate(
    { _id: sprintId, user: userId },
    { $set: { status: SPRINT_STATUS.ACTIVE } },
    { returnDocument: 'after' }
  );

  if (!sprint) {
    throw new NotFoundError('Sprint not found');
  }

  return sprint;
};

export const completeSprint = async (sprintId, userId, retrospective = {}) => {
  const sprint = await Sprint.findOne({ _id: sprintId, user: userId });
  if (!sprint) {
    throw new NotFoundError('Sprint not found');
  }

  if (sprint.status !== SPRINT_STATUS.ACTIVE) {
    throw new BadRequestError('Only an active sprint can be completed');
  }

  // Update retrospective and mark as completed
  sprint.status = SPRINT_STATUS.COMPLETED;
  if (retrospective) {
    sprint.retrospective = {
      ...sprint.retrospective,
      ...retrospective,
    };
  }
  await sprint.save();

  // Any tasks not 'Done' get moved back to the Product Backlog (sprint: null)
  await Task.updateMany(
    {
      sprint: sprint._id,
      user: userId,
      scrumStatus: { $ne: SCRUM_STATUS.DONE },
    },
    { $set: { sprint: null } }
  );

  return sprint;
};

export const getBacklog = async (userId) => {
  // Tasks with sprint: null are in the product backlog
  const backlogTasks = await Task.find({
    user: userId,
    sprint: null,
  }).sort({ createdAt: -1 });

  const totalPoints = backlogTasks.reduce((acc, t) => acc + (t.storyPoints || 0), 0);

  return { tasks: backlogTasks, totalPoints, count: backlogTasks.length };
};

export const moveTaskSprint = async (taskId, userId, sprintId) => {
  if (sprintId) {
    const sprint = await Sprint.findOne({ _id: sprintId, user: userId });
    if (!sprint) throw new NotFoundError('Target sprint not found');
  }

  const task = await Task.findOneAndUpdate(
    { _id: taskId, user: userId },
    { $set: { sprint: sprintId } },
    { returnDocument: 'after' }
  );

  if (!task) throw new NotFoundError('Task not found');
  return task;
};

export const updateScrumStatus = async (taskId, userId, scrumStatus) => {
  // Sync legacy status with scrum status
  let legacyStatus = TASK_STATUS.PENDING;
  if (scrumStatus === SCRUM_STATUS.IN_PROGRESS || scrumStatus === SCRUM_STATUS.IN_REVIEW) {
    legacyStatus = TASK_STATUS.IN_PROGRESS;
  } else if (scrumStatus === SCRUM_STATUS.DONE) {
    legacyStatus = TASK_STATUS.COMPLETED;
  }

  const task = await Task.findOneAndUpdate(
    { _id: taskId, user: userId },
    { $set: { scrumStatus, status: legacyStatus } },
    { returnDocument: 'after' }
  );

  if (!task) throw new NotFoundError('Task not found');
  return task;
};

export const getSprintBurndown = async (sprintId, userId) => {
  const sprint = await Sprint.findOne({ _id: sprintId, user: userId });
  if (!sprint) throw new NotFoundError('Sprint not found');

  const tasks = await Task.find({ sprint: sprint._id, user: userId });

  const totalStoryPoints = tasks.reduce((sum, t) => sum + (t.storyPoints || 0), 0);
  const doneStoryPoints = tasks
    .filter((t) => t.scrumStatus === SCRUM_STATUS.DONE)
    .reduce((sum, t) => sum + (t.storyPoints || 0), 0);
  const remainingStoryPoints = totalStoryPoints - doneStoryPoints;

  const statusDistribution = {
    [SCRUM_STATUS.TODO]: 0,
    [SCRUM_STATUS.IN_PROGRESS]: 0,
    [SCRUM_STATUS.IN_REVIEW]: 0,
    [SCRUM_STATUS.DONE]: 0,
  };

  tasks.forEach((t) => {
    if (statusDistribution[t.scrumStatus] !== undefined) {
      statusDistribution[t.scrumStatus]++;
    }
  });

  return {
    sprint,
    totalStoryPoints,
    doneStoryPoints,
    remainingStoryPoints,
    statusDistribution,
    completionPercentage: totalStoryPoints > 0 ? Math.round((doneStoryPoints / totalStoryPoints) * 100) : 0,
  };
};
