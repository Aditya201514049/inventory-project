/**
 * Sends a consistent success response.
 */
const sendResponse = (res, { statusCode = 200, message = 'Operation successful', data = null, meta = null }) => {
  const payload = {
    success: true,
    message,
  };

  if (data !== null) payload.data = data;
  if (meta) payload.meta = meta;

  return res.status(statusCode).json(payload);
};

module.exports = sendResponse;
