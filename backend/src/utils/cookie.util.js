import { env } from '../config/env.js';

export const getCookieOptions = (isRefresh = false) => {
  const isProduction = env.NODE_ENV === 'production';
  // 15m for access token, 7d for refresh token
  const maxAge = isRefresh ? 7 * 24 * 60 * 60 * 1000 : 15 * 60 * 1000;

  return {
    httpOnly: true,
    secure: isProduction, // true in HTTPS production, false in local development
    sameSite: isProduction ? 'none' : 'lax', // 'none' needed for cross-site cookie in prod, 'lax' for local dev
    maxAge,
    path: '/',
  };
};

export const clearCookieOptions = () => {
  const isProduction = env.NODE_ENV === 'production';
  return {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'none' : 'lax',
    path: '/',
  };
};
