import config from "../../config/env";

import { AppError } from "../../utils/AppError";
import bcrypt from "bcrypt";
import jwt, { type SignOptions } from "jsonwebtoken";
import { authRepository } from "./auth.repository";

const signup = async (payload: any) => {
  const { name, email, password, role = "attendee" } = payload;
  const existing = await authRepository.findUserByEmail(email);
  if (existing) {
    throw new AppError("email already registered", 409);
  }
  const saltRounds = 10;
  const hashedPassword = await bcrypt.hash(password, saltRounds);

  return authRepository.createUser(name, email, hashedPassword, role);
};

const login = async (payload: any) => {
  const { email, password } = payload;
  const user = await authRepository.findUserByEmail(email);
  if (!user) {
    throw new AppError("invalid email or password", 401);
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    throw new AppError("invalid email or password", 401);
  }

  const jwtPayload = {
    id: user.id,
    role: user.role,
  };

  const signOptions: SignOptions = {
    expiresIn: (config.jwt_expires_in as SignOptions["expiresIn"]) || "5d",
  };

  const token = jwt.sign(jwtPayload, config.jwt_secret, signOptions);

  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  };
};

export const authService = {
  signup,
  login,
};
