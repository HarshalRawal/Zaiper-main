import { Request, Response, NextFunction } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";
import { env } from "../config/env.config.js";
import { ApiError } from "../utils/ApiError.js";
import { StatusCodes } from "http-status-codes";

declare global {
  namespace Express {
    interface Request {
      user?: string;
    }
  }
}

export const authMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    // Read token from cookies (e.g., accessToken cookie)
    const accessToken = req.signedCookies?.accessToken;
    if (!accessToken) {
      throw new ApiError("Access token not found", StatusCodes.UNAUTHORIZED);
    }

    const decoded = jwt.verify(accessToken, env.ACCESS_TOKEN_SECRET) as JwtPayload;

    if (!decoded || !decoded.id) {
      throw new ApiError("Invalid access token", StatusCodes.UNAUTHORIZED);
    }

    req.user = decoded.id; // attach user id to request
    next();
  } catch (error) {
    next(
      new ApiError(
        "Authentication failed",
        StatusCodes.UNAUTHORIZED
      )
    );
  }
};
