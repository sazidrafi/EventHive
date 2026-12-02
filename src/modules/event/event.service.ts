import { AppError } from "../../utils/AppError";
import { eventRepository } from "./event.repository";

const checkId = (id: number) => {
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError("invalid event id", 400);
  }
};

const getOwnEvent = async (id: number, userId: number) => {
  checkId(id);

  const event = await eventRepository.getEventById(id);
  if (!event) {
    throw new AppError("event not found", 404);
  }
  if (event.organizer_id !== userId) {
    throw new AppError("forbidden: you are not the owner of this event", 403);
  }
  return event;
};

const createEvent = async (payload: any, organizerId: number) => {
  return eventRepository.createEvent(payload, organizerId);
};

const getAllEvents = async (search?: string) => {
  return eventRepository.getAllEvents(search);
};

const getSingleEvent = async (id: number) => {
  checkId(id);

  const row = await eventRepository.getEventById(id);
  if (!row) {
    throw new AppError("event not found", 404);
  }

  const { organizer_name, organizer_email, created_at, updated_at, ...event } =
    row;
  return {
    ...event,
    organizer: {
      id: event.organizer_id,
      name: organizer_name,
      email: organizer_email,
    },
    created_at,
    updated_at,
  };
};

const updateEvent = async (id: number, userId: number, payload: any) => {
  await getOwnEvent(id, userId);

  let availableSeats: number | undefined;
  if (payload.total_seats !== undefined) {
    const sold = await eventRepository.getSoldTickets(id);
    availableSeats = payload.total_seats - sold;

    if (availableSeats < 0) {
      throw new AppError(
        "total seats cannot be less than the tickets already sold",
        400,
      );
    }
  }

  return eventRepository.updateEvent(id, payload, availableSeats);
};

const deleteEvent = async (id: number, userId: number) => {
  await getOwnEvent(id, userId);

  const sold = await eventRepository.getSoldTickets(id);
  if (sold > 0) {
    throw new AppError(
      "event has confirmed bookings and cannot be deleted",
      400,
    );
  }

  await eventRepository.deleteEvent(id);
};

export const eventService = {
  createEvent,
  getAllEvents,
  getSingleEvent,
  updateEvent,
  deleteEvent,
};
