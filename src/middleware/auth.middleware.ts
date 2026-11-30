import type { Request, Response, NextFunction } from "express";

export type FieldError = { field: string; message: string };
export type Validator = (body: Record<string, unknown>) => FieldError[];

export const validate =
  (validator: Validator) => (req: Request, res: Response, next: NextFunction) => {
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