import { AppError } from "../../utils/AppError";
import { bookingRepository } from "./booking.repository";

const createBooking = async (userId: number, payload: any) => {
  const { event_id, tickets_booked } = payload;

  const event = await bookingRepository.findEventById(event_id);
  if (!event) {
    throw new AppError("event not found", 404);
  }

  if (event.organizer_id === userId) {
    throw new AppError("you cannot book your own event", 403);
  }

  if (new Date(event.date) < new Date()) {
    throw new AppError("event date has already passed", 400);
  }

  if (event.available_seats < tickets_booked) {
    throw new AppError("Insufficient available seats for this event", 400);
  }

  const totalPrice = Number(event.price) * tickets_booked;

  await bookingRepository.decreaseSeats(event_id, tickets_booked);
  return bookingRepository.createBooking(
    event_id,
    userId,
    tickets_booked,
    totalPrice,
  );
};

const getMyBookings = async (userId: number) => {
  const rows = await bookingRepository.getBookingsByUser(userId);

  return rows.map((row) => ({
    id: row.id,
    event: {
      id: row.event_id,
      title: row.event_title,
      date: row.event_date,
      location: row.event_location,
    },
    tickets_booked: row.tickets_booked,
    total_price: row.total_price,
    status: row.status,
    created_at: row.created_at,
  }));
};

const cancelBooking = async (id: number, userId: number) => {
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError("invalid booking id", 400);
  }

  const booking = await bookingRepository.findBookingById(id);
  if (!booking) {
    throw new AppError("booking not found", 404);
  }
  if (booking.attendee_id !== userId) {
    throw new AppError("forbidden: this booking belongs to another user", 403);
  }

  if (booking.status === "cancelled") {
    throw new AppError("booking is already cancelled", 409);
  }

  const event = await bookingRepository.findEventById(booking.event_id);
  if (new Date(event.date) < new Date()) {
    throw new AppError(
      "event has already started, booking cannot be cancelled",
      400,
    );
  }

  const cancelled = await bookingRepository.cancelBooking(id);
  await bookingRepository.increaseSeats(
    booking.event_id,
    booking.tickets_booked,
  );
  return cancelled;
};

export const bookingService = {
  createBooking,
  getMyBookings,
  cancelBooking,
};
