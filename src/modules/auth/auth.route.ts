import { Router } from "express";
import { authController } from "./auth.controller";
import { validate } from "../../middleware/auth.middleware";
import { validateLogin, validateSignup } from "./auth.validation";

const router = Router();

//* POST /api/v1/auth/signup
router.post("/signup", validate(validateSignup), authController.signup);

//* POST /api/v1/auth/login
router.post("/login", validate(validateLogin), authController.login);

export const authRoute = router;
