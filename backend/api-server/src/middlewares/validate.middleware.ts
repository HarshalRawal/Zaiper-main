import { NextFunction, Request, Response } from "express";
import { ZodTypeAny, ZodError } from "zod";
import { ApiError } from "../utils/ApiError.js";

export const validate =
  (schema: ZodTypeAny) =>
  (req: Request, res: Response, next: NextFunction) => {
    try {
      schema.parse({
        body: req.body,
        query: req.query,
        params: req.params,
      });
      next();
    } catch (err: any) {
      // Check if it's a Zod validation error
      if (err instanceof ZodError) {
        console.error("❌ Validation Errors:", err.issues);
        return next(
          new ApiError("Validation failed",400, {
            errors: err.issues, // Zod error details
          })
        );
      }
      
      // For any other unexpected errors
      console.error("❌ Unexpected validation error:", err);
      next(new ApiError("Internal validation error",500));
    }
  };