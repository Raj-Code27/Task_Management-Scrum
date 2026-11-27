import crypto from 'crypto';
import { User } from '../models/User.model.js';
import { RefreshToken } from '../models/RefreshToken.model.js';
import {
  BadRequestError,
  ConflictError,
  ForbiddenError,
  NotFoundError,
  UnauthorizedError,
} from '../errors/index.js';
import {
  hashToken,
  generateRandomToken,
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from '../utils/token.util.js';

export const registerUser = async ({ name, email, password }) => {
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new ConflictError('A user with this email address already exists');
  }

  const user = await User.create({ name, email, password });
  return user;
};

export const loginUser = async ({ email, password }) => {
  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    throw new UnauthorizedError('Invalid email or password');
  }

  // Issue Access & Refresh Tokens
  const tokenPayload = { userId: user._id, role: user.role };
  const accessToken = signAccessToken(tokenPayload);
  const refreshToken = signRefreshToken(tokenPayload);

  // Create new session / family
  const family = crypto.randomUUID();
  const tokenHash = hashToken(refreshToken);

  // 7 days expiration
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

  await RefreshToken.create({
    user: user._id,
    tokenHash,
    family,
    expiresAt,
  });

  return { user, accessToken, refreshToken };
};

export const rotateRefreshToken = async (oldRefreshToken) => {
  if (!oldRefreshToken) {
    throw new UnauthorizedError('Refresh token required');
  }

  let decoded;
  try {
    decoded = verifyRefreshToken(oldRefreshToken);
  } catch (err) {
    throw new UnauthorizedError('Invalid or expired refresh token');
  }

  const hashedOldToken = hashToken(oldRefreshToken);
  const existingTokenDoc = await RefreshToken.findOne({ tokenHash: hashedOldToken });

  // REUSE DETECTION: If token does not exist or was already revoked, someone is reusing an old token!
  if (!existingTokenDoc || existingTokenDoc.isRevoked) {
    // If we have a compromised family, revoke all tokens in this family to protect the user
    if (existingTokenDoc) {
      await RefreshToken.updateMany(
        { family: existingTokenDoc.family },
        { isRevoked: true }
      );
    }
    throw new ForbiddenError(
      'Security alert: Refresh token reuse detected. All sessions in this chain have been terminated. Please log in again.'
    );
  }

  // Mark old token as revoked
  existingTokenDoc.isRevoked = true;
  await existingTokenDoc.save();

  // Ensure user still exists
  const user = await User.findById(decoded.userId);
  if (!user) {
    throw new UnauthorizedError('User does not exist');
  }

  // Issue new pair with the same family
  const tokenPayload = { userId: user._id, role: user.role };
  const newAccessToken = signAccessToken(tokenPayload);
  const newRefreshToken = signRefreshToken(tokenPayload);
  const newHashedToken = hashToken(newRefreshToken);

  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

  await RefreshToken.create({
    user: user._id,
    tokenHash: newHashedToken,
    family: existingTokenDoc.family,
    expiresAt,
  });

  return { user, newAccessToken, newRefreshToken };
};

export const logoutUser = async (refreshToken) => {
  if (refreshToken) {
    const hashed = hashToken(refreshToken);
    await RefreshToken.deleteOne({ tokenHash: hashed });
  }
};

export const forgotPassword = async (email) => {
  const user = await User.findOne({ email });
  if (!user) {
    // Return early to prevent email enumeration
    return { resetToken: null };
  }

  const resetToken = generateRandomToken();
  const resetTokenHash = hashToken(resetToken);

  user.passwordResetToken = resetTokenHash;
  user.passwordResetExpires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
  await user.save({ validateBeforeSave: false });

  return { resetToken };
};

export const resetPassword = async ({ token, newPassword }) => {
  const hashedToken = hashToken(token);

  const user = await User.findOne({
    passwordResetToken: hashedToken,
    passwordResetExpires: { $gt: Date.now() },
  }).select('+passwordResetToken +passwordResetExpires');

  if (!user) {
    throw new BadRequestError('Password reset token is invalid or has expired');
  }

  user.password = newPassword;
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;
  await user.save();

  // Invalidate all active sessions for security
  await RefreshToken.deleteMany({ user: user._id });

  return user;
};

export const changePassword = async (userId, { currentPassword, newPassword }) => {
  const user = await User.findById(userId).select('+password');
  if (!user) {
    throw new NotFoundError('User not found');
  }

  const isMatch = await user.comparePassword(currentPassword);
  if (!isMatch) {
    throw new BadRequestError('Current password is incorrect');
  }

  user.password = newPassword;
  await user.save();

  // Invalidate refresh tokens
  await RefreshToken.deleteMany({ user: user._id });

  return user;
};
