import mongoose from 'mongoose';
import { Task } from '../models/Task.model.js';
import { NotFoundError } from '../errors/index.js';
import { TASK_STATUS } from '../constants/index.js';

export const createTask = async (userId, taskData) => {
  const task = await Task.create({
    ...taskData,
    user: userId,
  });
  return task;
};

export const getTasks = async (userId, queryParams) => {
  const {
    search,
    status,
    priority,
    dueBefore,
    dueAfter,
    sortBy = 'createdAt',
    order = 'desc',
    page = 1,
    limit = 10,
  } = queryParams;

  // Strict ownership isolation filter
  const filter = { user: new mongoose.Types.ObjectId(userId) };

  if (status) filter.status = status;
  if (priority) filter.priority = priority;

  if (dueBefore || dueAfter) {
    filter.dueDate = {};
    if (dueBefore) filter.dueDate.$lte = new Date(dueBefore);
    if (dueAfter) filter.dueDate.$gte = new Date(dueAfter);
  }

  if (search) {
    // Regex search on title and description (case-insensitive)
    filter.$or = [
      { title: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
    ];
  }

  const sortOrder = order === 'asc' ? 1 : -1;
  const sortOptions = { [sortBy]: sortOrder };

  const skip = (page - 1) * limit;

  const [tasks, total] = await Promise.all([
    Task.find(filter).sort(sortOptions).skip(skip).limit(limit),
    Task.countDocuments(filter),
  ]);

  return {
    tasks,
    meta: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1,
      hasNextPage: page * limit < total,
      hasPrevPage: page > 1,
    },
  };
};

export const getTaskById = async (taskId, userId) => {
  // Always query with both _id and user to guarantee ownership
  const task = await Task.findOne({ _id: taskId, user: userId });
  if (!task) {
    throw new NotFoundError('Task not found');
  }
  return task;
};

export const updateTask = async (taskId, userId, updateData) => {
  // Disallow user from reassigning task ownership via body
  const { user, _id, ...safeUpdateData } = updateData;

  const task = await Task.findOneAndUpdate(
    { _id: taskId, user: userId },
    { $set: safeUpdateData },
    { new: true, runValidators: true }
  );

  if (!task) {
    throw new NotFoundError('Task not found');
  }
  return task;
};

export const deleteTask = async (taskId, userId) => {
  const task = await Task.findOneAndDelete({ _id: taskId, user: userId });
  if (!task) {
    throw new NotFoundError('Task not found');
  }
  return task;
};

export const setTaskCompletion = async (taskId, userId, isCompleted) => {
  const newStatus = isCompleted ? TASK_STATUS.COMPLETED : TASK_STATUS.PENDING;
  const task = await Task.findOneAndUpdate(
    { _id: taskId, user: userId },
    { $set: { status: newStatus } },
    { new: true }
  );

  if (!task) {
    throw new NotFoundError('Task not found');
  }
  return task;
};

export const getDashboardStats = async (userId) => {
  const userObjectId = new mongoose.Types.ObjectId(userId);
  const now = new Date();

  // Aggregation pipeline to compute total, status counts, and overdue tasks in a single query
  const statsAggregation = await Task.aggregate([
    { $match: { user: userObjectId } },
    {
      $facet: {
        total: [{ $count: 'count' }],
        byStatus: [
          { $group: { _id: '$status', count: { $sum: 1 } } },
        ],
        byPriority: [
          { $group: { _id: '$priority', count: { $sum: 1 } } },
        ],
        overdue: [
          {
            $match: {
              status: { $ne: TASK_STATUS.COMPLETED },
              dueDate: { $lt: now, $ne: null },
            },
          },
          { $count: 'count' },
        ],
      },
    },
  ]);

  const raw = statsAggregation[0] || {};
  const totalTasks = raw.total?.[0]?.count || 0;
  const overdueTasks = raw.overdue?.[0]?.count || 0;

  const statusMap = {
    [TASK_STATUS.PENDING]: 0,
    [TASK_STATUS.IN_PROGRESS]: 0,
    [TASK_STATUS.COMPLETED]: 0,
  };
  (raw.byStatus || []).forEach((item) => {
    if (statusMap[item._id] !== undefined) {
      statusMap[item._id] = item.count;
    }
  });

  const priorityMap = {
    Low: 0,
    Medium: 0,
    High: 0,
  };
  (raw.byPriority || []).forEach((item) => {
    if (priorityMap[item._id] !== undefined) {
      priorityMap[item._id] = item.count;
    }
  });

  const completedTasks = statusMap[TASK_STATUS.COMPLETED];
  const pendingTasks = statusMap[TASK_STATUS.PENDING] + statusMap[TASK_STATUS.IN_PROGRESS];
  const completionPercentage = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  return {
    totalTasks,
    completedTasks,
    pendingTasks,
    overdueTasks,
    completionPercentage,
    statusBreakdown: statusMap,
    priorityBreakdown: priorityMap,
  };
};
