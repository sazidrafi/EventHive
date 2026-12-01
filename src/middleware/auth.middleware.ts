import type { NextFunction, Request, Response } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken";
import config from "../config/env";

type Role = "attendee" | "organizer";

declare global {
  namespace Express {
    interface Request {
      user?: { id: number; role: Role };
    }
  }
}

export type FieldError = { field: string; message: string };
export type Validator = (body: Record<string, unknown>) => FieldError[];

export const validate =
  (validator: Validator) =>
  (req: Request, res: Response, next: NextFunction) => {
    const errors = validator(req.body ?? {});

    if (errors.length > 0) {
      res.status(400).json({
        success: false,
        message: "Validation Error",
        errors,
      });
      return;
    }

    next();
  };

export const auth = (...roles: Role[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const header = req.headers.authorization;

    if (!header) {
      res
        .status(401)
        .json({ success: false, message: "Unauthorized: token missing" });
      return;
    }

    const token = header.startsWith("Bearer ") ? header.slice(7) : header;

    let decoded: JwtPayload;
    try {
      decoded = jwt.verify(token, config.jwt_secret) as JwtPayload;
    } catch (error) {
      res
        .status(401)
        .json({
          success: false,
          message: "Unauthorized: invalid or expired token",
        });
      return;
    }

    req.user = { id: decoded.id, role: decoded.role };

    if (roles.length > 0 && !roles.includes(decoded.role)) {
      res
        .status(403)
        .json({
          success: false,
          message: "Forbidden: you do not have permission",
        });
      return;
    }

    next();
  };
};
