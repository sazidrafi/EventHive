
import { pool } from "../../config/db";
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
  const salt = 10;
  const hashedPassword = await bcrypt.hash(password, salt);

  return authRepository.createUser(
    name,
    email,
    hashedPassword,
    role
  );
};

const login = async (payload: any) => {
  const { email, password } = payload;
  const user = await authRepository.findUserByEmail(payload.email);
  if (!user) {
    throw new AppError("invalid email or password", 401);
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    throw new AppError("invalid email or password", 401);
  }

  const token = jwt.sign({ id: user.id, role: user.role }, config.jwt_secret, {
    expiresIn: config.jwt_expires_in as NonNullable<SignOptions["expiresIn"]>,
  });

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
