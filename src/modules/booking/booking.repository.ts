import { pool } from "../../config/db";

const findEventById = async (id: number) => {
  const result = await pool.query(`SELECT * FROM events WHERE id = $1`, [id]);
  return result.rows[0] ?? null;
};

const decreaseSeats = async (eventId: number, tickets: number) => {
  await pool.query(
    `UPDATE events
     SET available_seats = available_seats - $1, updated_at = NOW()
     WHERE id = $2`,
    [tickets, eventId],
  );
};

const increaseSeats = async (eventId: number, tickets: number) => {
  await pool.query(
    `UPDATE events
     SET available_seats = available_seats + $1, updated_at = NOW()
     WHERE id = $2`,
    [tickets, eventId],
  );
};

const createBooking = async (
  eventId: number,
  attendeeId: number,
  ticketsBooked: number,
  totalPrice: number,
) => {
  const result = await pool.query(
    `INSERT INTO bookings (event_id, attendee_id, tickets_booked, total_price, status)
     VALUES ($1, $2, $3, $4, 'confirmed')
     RETURNING *`,
    [eventId, attendeeId, ticketsBooked, totalPrice],
  );
  return result.rows[0];
};

const getBookingsByUser = async (userId: number) => {
  const result = await pool.query(
    `SELECT b.id, b.tickets_booked, b.total_price, b.status, b.created_at,
            e.id AS event_id, e.title AS event_title,
            e.date AS event_date, e.location AS event_location
     FROM bookings b
     JOIN events e ON e.id = b.event_id
     WHERE b.attendee_id = $1
     ORDER BY b.created_at DESC`,
    [userId],
  );
  return result.rows;
};

const findBookingById = async (id: number) => {
  const result = await pool.query(`SELECT * FROM bookings WHERE id = $1`, [id]);
  return result.rows[0] ?? null;
};

const cancelBooking = async (id: number) => {
  const result = await pool.query(
    `UPDATE bookings
     SET status = 'cancelled', updated_at = NOW()
     WHERE id = $1
     RETURNING *`,
    [id],
  );
  return result.rows[0];
};

export const bookingRepository = {
  findEventById,
  decreaseSeats,
  increaseSeats,
  createBooking,
  getBookingsByUser,
  findBookingById,
  cancelBooking,
};
