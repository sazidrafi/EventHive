import type { FieldError } from "../../middleware/auth.middleware";

export const validateCreateBooking = (body: Record<string, unknown>): FieldError[] => {
  const errors: FieldError[] = [];
  const { event_id, tickets_booked } = body;

  if (typeof event_id !== "number" || event_id <= 0) {
    errors.push({ field: "event_id", message: "Event id is required" });
  }
  if (typeof tickets_booked !== "number" || tickets_booked < 1) {
    errors.push({ field: "tickets_booked", message: "Must be at least 1" });
  }

  return errors;
};