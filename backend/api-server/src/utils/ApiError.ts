export class ApiError extends Error {
  statusCode: number;
  isOperational: boolean;
  details?: any; // optional field to hold extra error info (like validation issues)

  constructor(message: string, statusCode = 500, details?: any, isOperational = true) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = isOperational;
    this.details = details;

    Error.captureStackTrace(this, this.constructor);
  }
}
