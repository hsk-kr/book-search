import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { config } from '../config';

interface TokenPayload {
  id: number;
  username: string;
  iat?: number;
  exp?: number;
}

const unauthorizedResponse = (res: Response) =>
  res.status(401).json({ message: 'Authentication required. Please sign in.' });

export const authenticate = (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return unauthorizedResponse(res);
  }

  const token = authHeader.split(' ')[1];

  try {
    const payload = jwt.verify(token, config.jwtSecret) as TokenPayload;
    req.user = { id: payload.id, username: payload.username };
    return next();
  } catch (error) {
    return unauthorizedResponse(res);
  }
};
