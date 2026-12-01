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
- Interview video: `<add video link here>`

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
git clone <repository-url>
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