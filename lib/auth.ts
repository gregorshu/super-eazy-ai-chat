import jwt from 'jsonwebtoken';
import { NextApiRequest } from 'next';

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret';

export interface AuthToken {
  userId: string;
  email: string;
}

export function signToken(payload: AuthToken) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '1d' });
}

export function verifyRequest(req: NextApiRequest): AuthToken | null {
  const auth = req.headers.authorization;
  if (!auth) return null;
  const [, token] = auth.split(' ');
  if (!token) return null;
  try {
    return jwt.verify(token, JWT_SECRET) as AuthToken;
  } catch (err) {
    return null;
  }
}
