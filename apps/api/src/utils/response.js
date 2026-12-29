// =============================
// Response
// =============================

// Creates the standard response payload used by API endpoints.
export class Response {
  // Stores the status, message, and optional response data.
  constructor(statusCode, message, data) {
    this.statusCode = statusCode;
    this.message = message;
    this.data = data;
  }
}

// Sends request validation errors in the standard response format.
export const sendValidationErrors = (res, errors) =>
  res.status(400).json(new Response(400, "Invalid request data.", { errors }));
// Provides the standard API response and validation formats.
