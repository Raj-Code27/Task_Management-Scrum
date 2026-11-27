import * as authService from '../services/auth.service.js';
import { sendResponse } from '../utils/apiResponse.util.js';
import { getCookieOptions, clearCookieOptions } from '../utils/cookie.util.js';
import { HTTP_STATUS } from '../constants/index.js';

export const register = async (req, res, next) => {
  try {
    const user = await authService.registerUser(req.body);
    return sendResponse(
      res,
      HTTP_STATUS.CREATED,
      'User registered successfully',
      { user }
    );
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const { user, accessToken, refreshToken } = await authService.loginUser(req.body);

    res.cookie('accessToken', accessToken, getCookieOptions(false));
    res.cookie('refreshToken', refreshToken, getCookieOptions(true));

    return sendResponse(res, HTTP_STATUS.OK, 'Logged in successfully', {
      user,
      accessToken, // Returned for clients that store access tokens in memory
    });
  } catch (error) {
    next(error);
  }
};

export const refresh = async (req, res, next) => {
  try {
    const refreshToken = req.cookies?.refreshToken || req.body?.refreshToken;
    const { user, newAccessToken, newRefreshToken } =
      await authService.rotateRefreshToken(refreshToken);

    res.cookie('accessToken', newAccessToken, getCookieOptions(false));
    res.cookie('refreshToken', newRefreshToken, getCookieOptions(true));

    return sendResponse(
      res,
      HTTP_STATUS.OK,
      'Token refreshed successfully (with rotation)',
      {
        user,
        accessToken: newAccessToken,
      }
    );
  } catch (error) {
    next(error);
  }
};

export const logout = async (req, res, next) => {
  try {
    const refreshToken = req.cookies?.refreshToken || req.body?.refreshToken;
    await authService.logoutUser(refreshToken);

    res.clearCookie('accessToken', clearCookieOptions());
    res.clearCookie('refreshToken', clearCookieOptions());

    return sendResponse(res, HTTP_STATUS.OK, 'Logged out successfully');
  } catch (error) {
    next(error);
  }
};

export const forgotPassword = async (req, res, next) => {
  try {
    const { resetToken } = await authService.forgotPassword(req.body.email);
    // In production, send email; in dev/testing, also return token
    return sendResponse(
      res,
      HTTP_STATUS.OK,
      'If an account exists with that email, a reset token has been issued',
      resetToken ? { resetToken } : null
    );
  } catch (error) {
    next(error);
  }
};

export const resetPassword = async (req, res, next) => {
  try {
    await authService.resetPassword(req.body);
    return sendResponse(res, HTTP_STATUS.OK, 'Password reset successfully. You can now log in.');
  } catch (error) {
    next(error);
  }
};
