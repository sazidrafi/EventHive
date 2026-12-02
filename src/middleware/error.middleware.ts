import type { NextFunction, Request, Response } from "express";
import { AppError } from "../utils/AppError";

export const errorHandler = (err: any, _req: Request, res: Response, _next: NextFunction) => {

  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      success: false,
      message: err.message,
    });
    return;
  }

  if (err.type === "entity.parse.failed") {
    res.status(400).json({ success: false, message: "Invalid JSON body" });
    return;
  }

  if (err.code === "23505") {
    res.status(409).json({ success: false, message: "Duplicate value" });
    return;
  }

  const badDataCodes = ["22P02", "22007", "22008", "22003", "23502", "23503", "23514"];
  if (badDataCodes.includes(err.code)) {
    res.status(400).json({ success: false, message: "Invalid data" });
    return;
  }

  console.log(err);
  res.status(500).json({ success: false, message: "Internal Server Error" });
};