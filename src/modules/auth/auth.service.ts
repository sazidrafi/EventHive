import { pool } from "../../db";
import { AppError } from "../../utils/AppError";
import bcrypt from 'bcrypt';

const signup = async (payload: any) => {
  const { name, email, password, role = "attendee" } = payload;
  const existing = await pool.query(`SELECT id FROM users WHERE email = $1`, [
    email,
  ]);
  if (existing.rows.length > 0) {
    throw new AppError("Email already registered", 409);
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    
  const result = await pool.query(
    `INSERT INTO users (name, email, password, role)
     VALUES ($1, $2, $3, $4)
     RETURNING id, name, email, role, created_at, updated_at`,
    [name, email, hashedPassword, role],
  );
  return result.rows[0];
};

const login = async (payload: any) => {
  const { email, password } = payload;
};

export const authService = {
  signup,
  login,
};
