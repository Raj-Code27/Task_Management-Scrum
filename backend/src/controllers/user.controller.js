import * as userService from '../services/user.service.js';
import * as authService from '../services/auth.service.js';
import { sendResponse } from '../utils/apiResponse.util.js';
import { HTTP_STATUS } from '../constants/index.js';

export const getMe = async (req, res, next) => {
  try {
    const user = await userService.getUserById(req.user._id);
    return sendResponse(res, HTTP_STATUS.OK, 'Profile retrieved successfully', { user });
  } catch (error) {
    next(error);
  }
};

export const updateMe = async (req, res, next) => {
  try {
    const updatedUser = await userService.updateProfile(req.user._id, req.body);
    return sendResponse(res, HTTP_STATUS.OK, 'Profile updated successfully', { user: updatedUser });
  } catch (error) {
    next(error);
  }
};

export const changePassword = async (req, res, next) => {
  try {
    await authService.changePassword(req.user._id, req.body);
    return sendResponse(res, HTTP_STATUS.OK, 'Password changed successfully. Please log in again.');
  } catch (error) {
    next(error);
  }
};

export const getAllUsers = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = Math.min(parseInt(req.query.limit, 10) || 10, 50);
    const result = await userService.listAllUsers({ page, limit });
    return sendResponse(res, HTTP_STATUS.OK, 'Users retrieved successfully', result.users, result.meta);
  } catch (error) {
    next(error);
  }
};

export const updateUserByAdmin = async (req, res, next) => {
  try {
    const updated = await userService.updateUserByAdmin(req.params.id, req.body);
    return sendResponse(res, HTTP_STATUS.OK, 'User updated by admin', { user: updated });
  } catch (error) {
    next(error);
  }
};

export const deleteUserByAdmin = async (req, res, next) => {
  try {
    await userService.deleteUserByAdmin(req.params.id);
    return sendResponse(res, HTTP_STATUS.OK, 'User deleted successfully');
  } catch (error) {
    next(error);
  }
};
