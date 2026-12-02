import { Router } from "express";
import { auth, validate } from "../../middleware/auth.middleware";
import { bookingController } from "./booking.controller";
import { validateCreateBooking } from "./booking.validation";

const router = Router();

//* POST /api/v1/bookings
router.post("/", auth(), validate(validateCreateBooking), bookingController.createBooking);
//* GET /api/v1/bookings
router.get("/", auth(), bookingController.getMyBookings);
//* PATCH /api/v1/bookings/:id/cancel
router.patch("/:id/cancel", auth(), bookingController.cancelBooking);

export const bookingRoute = router;