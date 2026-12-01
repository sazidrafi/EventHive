import { AppError } from "../../utils/AppError";
import { eventRepository } from "./event.repository";

const createEvent = async (payload: any, organizerId: number) => {
  return eventRepository.createEvent(payload, organizerId);
};

const getAllEvents = async (search?: string) => {
  return eventRepository.getAllEvents(search);
};

const getSingleEvent = async (id: number) => {
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError("invalid event id", 400);
  }

  const row = await eventRepository.getEventById(id);
  if (!row) {
    throw new AppError("event not found", 404);
  }

  const { organizer_name, organizer_email, ...event } = row;
  return {
    ...event,
    organizer: {
      id: event.organizer_id,
      name: organizer_name,
      email: organizer_email,
    },
  };
};

export const eventService = {
  createEvent,
  getAllEvents,
  getSingleEvent,
};