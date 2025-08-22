import { Request, Response, NextFunction } from "express";
import { ApiError } from "../utils/ApiError.js";
import { apiResponse } from "../utils/apiResponse.js";

export const errorMiddleware = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  console.error(err);

  // Check if it's your custom ApiError
  if (err instanceof ApiError) {
    return res.status(err.statusCode).json(
      apiResponse({
        message: err.message,
        statusCode: err.statusCode,
        data: {
          details: err.details || null, // <-- include validation/extra info
          isOperational: err.isOperational,
          ...(process.env.NODE_ENV === "development" && { stack: err.stack })
        }
      })
    );
  }

  // Handle unknown errors (like runtime errors)
  const statusCode = err.statusCode || 500;
  const message = err.message || "Something went wrong";

  res.status(statusCode).json(
    apiResponse({
      message,
      statusCode,
      data: {
        ...(err.errors && { details: err.errors }), // e.g. from zod/joi
        ...(process.env.NODE_ENV === "development" && { stack: err.stack })
      }
    })
  );
};
