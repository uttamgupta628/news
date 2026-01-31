import jwt, { SignOptions } from "jsonwebtoken";

interface JWTPayload {
  id: string;
  email: string;
}

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key";
const JWT_EXPIRE: SignOptions["expiresIn"] =
  (process.env.JWT_EXPIRE as SignOptions["expiresIn"]) || "7d";

export const generateToken = (payload: JWTPayload): string => {
  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: JWT_EXPIRE,
  });
};

export const verifyToken = (token: string): JWTPayload => {
  return jwt.verify(token, JWT_SECRET) as JWTPayload;
};
