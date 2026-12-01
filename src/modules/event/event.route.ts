import { Router } from "express";
import { auth, validate } from "../../middleware/auth.middleware";
import { eventController } from "./event.controller";
import { validateCreateEvent } from "./event.validation";

const router = Router();

//* POST /api/v1/events
router.post("/", auth("organizer"), validate(validateCreateEvent), eventController.createEvent);
//* GET /api/v1/events
router.get("/", eventController.getAllEvent);
//* GET /api/v1/events/:id
router.get("/:id", eventController.getSingleEvent);

export const eventRoute = router;