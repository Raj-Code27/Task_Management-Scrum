import { User } from '../models/User.model.js';
import { NotFoundError } from '../errors/index.js';

export const getUserById = async (userId) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new NotFoundError('User not found');
  }
  return user;
};

export const updateProfile = async (userId, updateData) => {
  const user = await User.findByIdAndUpdate(
    userId,
    { name: updateData.name },
    { new: true, runValidators: true }
  );
  if (!user) {
    throw new NotFoundError('User not found');
  }
  return user;
};

export const listAllUsers = async ({ page = 1, limit = 10 }) => {
  const skip = (page - 1) * limit;
  const [users, total] = await Promise.all([
    User.find().skip(skip).limit(limit).sort({ createdAt: -1 }),
    User.countDocuments(),
  ]);

  return {
    users,
    meta: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

export const updateUserByAdmin = async (userId, data) => {
  const user = await User.findByIdAndUpdate(
    userId,
    { role: data.role, isVerified: data.isVerified },
    { new: true, runValidators: true }
  );
  if (!user) {
    throw new NotFoundError('User not found');
  }
  return user;
};

export const deleteUserByAdmin = async (userId) => {
  const user = await User.findByIdAndDelete(userId);
  if (!user) {
    throw new NotFoundError('User not found');
  }
  return user;
};
