import type { FieldError } from "../../middleware/auth.middleware";

export const validateSignup = (body: Record<string, unknown>): FieldError[] => {
  const errors: FieldError[] = [];
  const { name, email, password, role } = body;

  if (!name || typeof name !== "string") {
    errors.push({ field: "name", message: "Name is required" });
  }
  if (!email || typeof email !== "string") {
    errors.push({ field: "email", message: "Email is required" });
  }
  if (!password || typeof password !== "string") {
    errors.push({ field: "password", message: "Password is required" });
  }
  if (role !== undefined && role !== "attendee" && role !== "organizer") {
    errors.push({ field: "role", message: "Role must be attendee or organizer" });
  }

  return errors;
};

export const validateLogin = (body: Record<string, unknown>): FieldError[] => {
  const errors: FieldError[] = [];
  const { email, password } = body;

  if (!email || typeof email !== "string") {
    errors.push({ field: "email", message: "Email is required" });
  }
  if (!password || typeof password !== "string") {
    errors.push({ field: "password", message: "Password is required" });
  }

  return errors;
};