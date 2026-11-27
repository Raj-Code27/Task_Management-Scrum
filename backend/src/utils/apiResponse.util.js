export const sendResponse = (res, statusCode, message, data = null, meta = null) => {
  const responseBody = {
    success: true,
    message,
    ...(data !== null && { data }),
    ...(meta !== null && { meta }),
  };
  return res.status(statusCode).json(responseBody);
};
