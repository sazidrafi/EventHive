# EventHive

EventHive is a backend API for an event and ticket booking system. There are two types of users: organizers and attendees. Organizers create and manage events. Attendees book tickets for those events and can cancel their bookings later.

## Tech Stack

- Node.js and TypeScript (strict mode)
- Express 5
- PostgreSQL with the `pg` driver (no ORM)
- bcrypt for password hashing
- JSON Web Token (JWT) for authentication

## Links

- Live URL: `<add live deployment link here>`
- Interview video: `https://drive.google.com/drive/folders/1SnPNkCLBi7AdGsQ-_cDyRtSbX8k5rC1r?usp=sharing`

## Project Structure

```
src/
├── config/        database connection and environment variables
├── middleware/    auth and validation middleware
├── modules/       auth, event and booking
├── utils/         AppError class
├── app.ts
└── server.ts
schema.sql         SQL to create the tables
```

Each module has its own route, controller, service and repository files. Only the repository files run SQL queries.

## Setup

You need Node.js 22 or 24 and a PostgreSQL database (a local one or a hosted one like Neon).

1. Clone the repository and install the packages.

```bash
git clone <https://github.com/sazidrafi/EventHive>
cd EventHive
npm install
```

2. Create a `.env` file in the root folder.

3. Create the tables by running `schema.sql` on your database. You can paste it into your database's SQL editor, or run this command:

```bash
psql "<your-database-url>" -f schema.sql
```

4. Start the server.

```bash
npm run dev
```

## Environment Variables

```
DATABASE_URL=your_postgresql_connection_string
JWT_SECRET=your_secret_key
JWT_EXPIRES_IN=7d
PORT=5000
```

| Name | Description |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string |
| `JWT_SECRET` | Secret key used to sign tokens |
| `JWT_EXPIRES_IN` | How long a token stays valid, for example `7d` or `12h` |
| `PORT` | Port the server runs on |

## Database

There are three tables.

- `users`: name, email, hashed password and role (`attendee` or `organizer`)
- `events`: event details, total seats, available seats, price and the organizer
- `bookings`: which attendee booked which event, number of tickets, total price and status (`confirmed` or `cancelled`)

When an event is deleted, its bookings are deleted with it.

## API Documentation

Base path: `/api/v1`

All responses use the same shape.

Success:

```json
{
  "success": true,
  "message": "Some message",
  "data": {}
}
```

Error:

```json
{
  "success": false,
  "message": "Some message"
}
```

Validation errors also include an `errors` array.

### Authentication

Protected endpoints need a token in the `Authorization` header. Both of these formats work:

```
Authorization: Bearer <token>
Authorization: <token>
```

- `401` means the token is missing, wrong or expired.
- `403` means the token is fine but the user's role does not allow this action.

### Auth Endpoints

#### 1. Sign up

`POST /api/v1/auth/signup`

Access: public

Request body:

```json
{
  "name": "Sarah Connor",
  "email": "sarah@eventhive.com",
  "password": "securePassword123",
  "role": "organizer"
}
```

`role` is optional. If it is left out, the user becomes an `attendee`. Only `attendee` and `organizer` are accepted.

Success response (`201 Created`):

```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "id": 1,
    "name": "Sarah Connor",
    "email": "sarah@eventhive.com",
    "role": "organizer",
    "created_at": "2026-11-15T09:00:00.000Z",
    "updated_at": "2026-11-15T09:00:00.000Z"
  }
}
```

The password is never returned.

Errors:

- `400` if `name`, `email` or `password` is missing, or the role is not valid
- `409` if the email is already registered

Example `400` response:

```json
{
  "success": false,
  "message": "Validation Error",
  "errors": [
    { "field": "email", "message": "Email is required" }
  ]
}
```

Example `409` response:

```json
{
  "success": false,
  "message": "email already registered"
}
```

#### 2. Log in

`POST /api/v1/auth/login`

Access: public

Request body:

```json
{
  "email": "sarah@eventhive.com",
  "password": "securePassword123"
}
```

Success response (`200 OK`):

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 1,
      "name": "Sarah Connor",
      "email": "sarah@eventhive.com",
      "role": "organizer"
    }
  }
}
```

The token contains the user's `id` and `role`.

Errors:

- `400` if `email` or `password` is missing
- `401` if the email or the password is wrong. The message is the same in both cases:

```json
{
  "success": false,
  "message": "invalid email or password"
}
```


### Event Endpoints

#### 3. Create an event

`POST /api/v1/events`

Access: protected, organizer only

Request body:

```json
{
  "title": "TypeScript Advanced Architecture",
  "description": "Deep dive into enterprise TS patterns and modular design.",
  "category": "tech",
  "date": "2026-12-10T10:00:00.000Z",
  "location": "Dhaka Tech Hub",
  "total_seats": 50,
  "price": 1500.00
}
```

The organizer is taken from the token, not from the request body. `available_seats` starts equal to `total_seats`.

Success response (`201 Created`):

```json
{
  "success": true,
  "message": "Event created successfully",
  "data": {
    "id": 1,
    "title": "TypeScript Advanced Architecture",
    "description": "Deep dive into enterprise TS patterns and modular design.",
    "category": "tech",
    "date": "2026-12-10T10:00:00.000Z",
    "location": "Dhaka Tech Hub",
    "total_seats": 50,
    "available_seats": 50,
    "price": "1500.00",
    "organizer_id": 1,
    "created_at": "2026-11-15T10:30:00.000Z",
    "updated_at": "2026-11-15T10:30:00.000Z"
  }
}
```

Errors:

- `400` if a required field is missing, `total_seats` is not above 0, or `price` is below 0
- `401` if the token is missing or not valid
- `403` if the user is not an organizer

#### 4. Get all events

`GET /api/v1/events`

`GET /api/v1/events?search=TypeScript`

Access: public

| Query | Description |
| --- | --- |
| `search` (optional) | Case-insensitive partial match on the title or the description |

Without `search`, all events are returned, newest first.

Success response (`200 OK`):

```json
{
  "success": true,
  "message": "Events retrieved successfully",
  "data": [
    {
      "id": 1,
      "title": "TypeScript Advanced Architecture",
      "description": "Deep dive into enterprise TS patterns and modular design.",
      "category": "tech",
      "date": "2026-12-10T10:00:00.000Z",
      "location": "Dhaka Tech Hub",
      "total_seats": 50,
      "available_seats": 50,
      "price": "1500.00",
      "organizer_id": 1,
      "created_at": "2026-11-15T10:30:00.000Z",
      "updated_at": "2026-11-15T10:30:00.000Z"
    }
  ]
}
```

If nothing is found, the response is still `200` and `data` is an empty array (`[]`).

#### 5. Get a single event

`GET /api/v1/events/:id`

Access: public

Success response (`200 OK`):

```json
{
  "success": true,
  "message": "Event retrieved successfully",
  "data": {
    "id": 1,
    "title": "TypeScript Advanced Architecture",
    "description": "Deep dive into enterprise TS patterns and modular design.",
    "category": "tech",
    "date": "2026-12-10T10:00:00.000Z",
    "location": "Dhaka Tech Hub",
    "total_seats": 50,
    "available_seats": 50,
    "price": "1500.00",
    "organizer_id": 1,
    "organizer": {
      "id": 1,
      "name": "Sarah Connor",
      "email": "sarah@eventhive.com"
    },
    "created_at": "2026-11-15T10:30:00.000Z",
    "updated_at": "2026-11-15T10:30:00.000Z"
  }
}
```

Errors:

- `400` if the id is not valid
- `404` if the event is not found

#### 6. Update an event

`PATCH /api/v1/events/:id`

Access: protected, only the organizer who created the event

You can update `title`, `description`, `category`, `date`, `location`, `total_seats` and `price`. At least one field is required, and only the fields you send are changed.

Request body:

```json
{
  "title": "TypeScript Masterclass",
  "total_seats": 60
}
```

Seat rule: when `total_seats` is updated, `available_seats` becomes the new total minus the tickets already sold (confirmed bookings). For example, if an event has 50 seats and 10 are sold, changing `total_seats` to 60 gives 50 available seats. If `total_seats` is not sent, `available_seats` stays the same.

A price change only affects new bookings. Old bookings keep their original `total_price`.

Success response (`200 OK`):

```json
{
  "success": true,
  "message": "Event updated successfully",
  "data": {
    "id": 1,
    "title": "TypeScript Masterclass",
    "description": "Deep dive into enterprise TS patterns and modular design.",
    "category": "tech",
    "date": "2026-12-10T10:00:00.000Z",
    "location": "Dhaka Tech Hub",
    "total_seats": 60,
    "available_seats": 60,
    "price": "1500.00",
    "organizer_id": 1,
    "created_at": "2026-11-15T10:30:00.000Z",
    "updated_at": "2026-11-15T11:00:00.000Z"
  }
}
```

Errors:

- `400` if the body is empty, a value is not valid, the id is not valid, or the new `total_seats` is lower than the tickets already sold
- `401` if the token is missing or not valid
- `403` if the user is not the owner of the event
- `404` if the event is not found

#### 7. Delete an event

`DELETE /api/v1/events/:id`

Access: protected, only the organizer who created the event

An event with confirmed bookings cannot be deleted. If it only has cancelled bookings, the event is deleted together with them.

Success response (`200 OK`):

```json
{
  "success": true,
  "message": "Event deleted successfully",
  "data": null
}
```

Errors:

- `400` if the event has confirmed bookings, or the id is not valid
- `401` if the token is missing or not valid
- `403` if the user is not the owner of the event
- `404` if the event is not found

### Booking Endpoints

#### 8. Book tickets

`POST /api/v1/bookings`

Access: protected, any logged in user (attendee or organizer)

Request body:

```json
{
  "event_id": 1,
  "tickets_booked": 2
}
```

The server checks these in order:

1. The event must exist.
2. An organizer cannot book their own event.
3. The event date must not have passed.
4. There must be enough available seats.

Then `total_price` is calculated as the event price times `tickets_booked`, the seats are reduced, and the booking is saved with the status `confirmed`. The attendee is taken from the token.

Success response (`201 Created`):

```json
{
  "success": true,
  "message": "Tickets booked successfully",
  "data": {
    "id": 1,
    "event_id": 1,
    "attendee_id": 2,
    "tickets_booked": 2,
    "total_price": "3000.00",
    "status": "confirmed",
    "created_at": "2026-11-15T11:15:00.000Z",
    "updated_at": "2026-11-15T11:15:00.000Z"
  }
}
```

Errors:

- `400` if the body is not valid, there are not enough seats, or the event date has passed
- `401` if the token is missing or not valid
- `403` if an organizer tries to book their own event
- `404` if the event is not found

#### 9. Get my bookings

`GET /api/v1/bookings`

Access: protected, any logged in user

Only the bookings of the logged in user are returned, newest first.

Success response (`200 OK`):

```json
{
  "success": true,
  "message": "Bookings retrieved successfully",
  "data": [
    {
      "id": 1,
      "event": {
        "id": 1,
        "title": "TypeScript Masterclass",
        "date": "2026-12-10T10:00:00.000Z",
        "location": "Dhaka Tech Hub"
      },
      "tickets_booked": 2,
      "total_price": "3000.00",
      "status": "confirmed",
      "created_at": "2026-11-15T11:15:00.000Z"
    }
  ]
}
```

If the user has no bookings, `data` is an empty array (`[]`).

Errors:

- `401` if the token is missing or not valid

#### 10. Cancel a booking

`PATCH /api/v1/bookings/:id/cancel`

Access: protected, only the user who made the booking

The server checks these in order:

1. The booking must exist, and it must belong to the logged in user.
2. The booking must not be cancelled already.
3. The event date must not have passed.

Then the booking status changes to `cancelled` and the tickets are added back to the event's available seats.

Success response (`200 OK`):

```json
{
  "success": true,
  "message": "Booking cancelled successfully",
  "data": {
    "id": 1,
    "event_id": 1,
    "attendee_id": 2,
    "tickets_booked": 2,
    "total_price": "3000.00",
    "status": "cancelled",
    "created_at": "2026-11-15T11:15:00.000Z",
    "updated_at": "2026-11-15T12:00:00.000Z"
  }
}
```

Errors:

- `400` if the id is not valid, or the event date has passed
- `401` if the token is missing or not valid
- `403` if the booking belongs to another user
- `404` if the booking is not found
- `409` if the booking is already cancelled