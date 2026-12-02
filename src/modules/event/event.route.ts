import { Router } from "express";
import { auth, validate } from "../../middleware/auth.middleware";
import { eventController } from "./event.controller";
import { validateCreateEvent, validateUpdateEvent } from "./event.validation";

const router = Router();

//* POST /api/v1/events
router.post("/", auth("organizer"), validate(validateCreateEvent), eventController.createEvent);
//* GET /api/v1/events
router.get("/", eventController.getAllEvent);
//* GET /api/v1/events/:id
router.get("/:id", eventController.getSingleEvent);
//* PATCH /api/v1/events/:id
router.patch("/:id", auth("organizer"), validate(validateUpdateEvent), eventController.updateEvent);
//* DELETE /api/v1/events/:id
router.delete("/:id", auth("organizer"), eventController.deleteEvent);

export const eventRoute = router;