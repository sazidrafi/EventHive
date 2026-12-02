import type { FieldError } from "../../middleware/auth.middleware";

export const validateCreateEvent = (body: Record<string, unknown>): FieldError[] => {
  const errors: FieldError[] = [];
  const { title, description, category, date, location, total_seats, price } = body;

  if (!title) {
    errors.push({ field: "title", message: "Title is required" });
  }
  if (!description) {
    errors.push({ field: "description", message: "Description is required" });
  }
  if (!category) {
    errors.push({ field: "category", message: "Category is required" });
  }
  if (!date) {
    errors.push({ field: "date", message: "Date is required" });
  }
  if (!location) {
    errors.push({ field: "location", message: "Location is required" });
  }
  if (typeof total_seats !== "number" || total_seats <= 0) {
    errors.push({ field: "total_seats", message: "Total seats must be greater than 0" });
  }
  if (typeof price !== "number" || price < 0) {
    errors.push({ field: "price", message: "Price must be 0 or more" });
  }

  return errors;
};

export const validateUpdateEvent = (body: Record<string, unknown>): FieldError[] => {
  const errors: FieldError[] = [];
  const { title, description, category, date, location, total_seats, price } = body;


  if (
    title === undefined &&
    description === undefined &&
    category === undefined &&
    date === undefined &&
    location === undefined &&
    total_seats === undefined &&
    price === undefined
  ) {
    errors.push({ field: "body", message: "At least one field is required" });
    return errors;
  }


  if (title !== undefined && !title) {
    errors.push({ field: "title", message: "Title cannot be empty" });
  }
  if (description !== undefined && !description) {
    errors.push({ field: "description", message: "Description cannot be empty" });
  }
  if (category !== undefined && !category) {
    errors.push({ field: "category", message: "Category cannot be empty" });
  }
  if (date !== undefined && !date) {
    errors.push({ field: "date", message: "Date cannot be empty" });
  }
  if (location !== undefined && !location) {
    errors.push({ field: "location", message: "Location cannot be empty" });
  }
  if (total_seats !== undefined && (typeof total_seats !== "number" || total_seats <= 0)) {
    errors.push({ field: "total_seats", message: "Total seats must be greater than 0" });
  }
  if (price !== undefined && (typeof price !== "number" || price < 0)) {
    errors.push({ field: "price", message: "Price must be 0 or more" });
  }

  return errors;
};