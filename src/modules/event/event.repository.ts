import { pool } from "../../config/db";

const createEvent = async (data: any, organizerId: number) => {
  const { title, description, category, date, location, total_seats, price } =
    data;

  const result = await pool.query(
    `INSERT INTO events
       (title, description, category, date, location, total_seats, available_seats, price, organizer_id)
     VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8)
     RETURNING *`,
    [
      title,
      description,
      category,
      date,
      location,
      total_seats,
      price,
      organizerId,
    ],
  );
  return result.rows[0];
};

const getAllEvents = async (search?: string) => {
  if (search) {
    const result = await pool.query(
      `SELECT * FROM events
       WHERE title ILIKE $1 OR description ILIKE $1
       ORDER BY created_at DESC`,
      [`%${search}%`],
    );
    return result.rows;
  }

  const result = await pool.query(
    `SELECT * FROM events ORDER BY created_at DESC`,
  );
  return result.rows;
};

const getEventById = async (id: number) => {
  const result = await pool.query(
    `SELECT e.*, u.name AS organizer_name, u.email AS organizer_email
     FROM events e
     JOIN users u ON u.id = e.organizer_id
     WHERE e.id = $1`,
    [id],
  );
  return result.rows[0] ?? null;
};

const getSoldTickets = async (eventId: number) => {
  const result = await pool.query(
    `SELECT COALESCE(SUM(tickets_booked), 0)::int AS sold
     FROM bookings
     WHERE event_id = $1 AND status = 'confirmed'`,
    [eventId],
  );
  return result.rows[0].sold as number;
};

const updateEvent = async (id: number, data: any, availableSeats?: number) => {
  const fields = [
    "title",
    "description",
    "category",
    "date",
    "location",
    "total_seats",
    "price",
  ];
  const setParts: string[] = [];
  const values: any[] = [];

  for (const field of fields) {
    if (data[field] !== undefined) {
      values.push(data[field]);
      setParts.push(`${field} = $${values.length}`);
    }
  }

  if (availableSeats !== undefined) {
    values.push(availableSeats);
    setParts.push(`available_seats = $${values.length}`);
  }

  setParts.push("updated_at = NOW()");

  values.push(id);
  const result = await pool.query(
    `UPDATE events SET ${setParts.join(", ")} WHERE id = $${values.length} RETURNING *`,
    values,
  );
  return result.rows[0];
};

const deleteEvent = async (id: number) => {
  await pool.query(`DELETE FROM events WHERE id = $1`, [id]);
};

export const eventRepository = {
  createEvent,
  getAllEvents,
  getEventById,
  getSoldTickets,
  updateEvent,
  deleteEvent,
};
