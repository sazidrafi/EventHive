import { Router } from "express";
import { authController } from "./auth.controller";
import { loginSchema, signupSchema } from "./auth.validation";

const router = Router();

//* POST /api/v1/auth/signup
router.post("/signup", authController.signup);

//* POST /api/v1/auth/login
router.post("/login", authController.login);

export const authRoute = router;