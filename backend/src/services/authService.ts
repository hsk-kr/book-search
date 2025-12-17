import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { query } from '../db';
import { config } from '../config';
import { badRequest } from '../utils/errors';

interface Credentials {
  username: string;
  password: string;
}

interface DbUser {
  id: number;
  username: string;
  password: string;
}

interface AuthPayload {
  id: number;
  username: string;
}

const normalizeUsername = (username: string) => (username || '').trim();

const validatePassword = (password?: string) => {
  if (!password || typeof password !== 'string') {
    throw badRequest('Password is required');
  }

  if (password.trim().length < 6) {
    throw badRequest('Password must be at least 6 characters long');
  }
};

const validateUsername = (username?: string) => {
  if (!username || typeof username !== 'string' || !username.trim()) {
    throw badRequest('Username is required');
  }

  if (username.trim().length < 3) {
    throw badRequest('Username must be at least 3 characters long');
  }
};

const toAuthPayload = (user: Pick<DbUser, 'id' | 'username'>): AuthPayload => ({
  id: user.id,
  username: user.username
});

const issueToken = (user: Pick<DbUser, 'id' | 'username'>) =>
  jwt.sign(toAuthPayload(user), config.jwtSecret, {
    expiresIn: config.tokenExpiresIn
  });

type AuthResult = { token: string; user: AuthPayload };

export const signup = async ({ username, password }: Credentials): Promise<AuthResult> => {
  validateUsername(username);
  validatePassword(password);
  const cleanedUsername = normalizeUsername(username);

  const existing = await query<Pick<DbUser, 'id'>>('SELECT id FROM users WHERE username = $1', [
    cleanedUsername
  ]);

  if (existing.rowCount > 0) {
    throw badRequest('Username already exists');
  }

  const hashed = await bcrypt.hash(password, config.saltRounds);
  const result = await query<Pick<DbUser, 'id' | 'username'>>(
    'INSERT INTO users (username, password) VALUES ($1, $2) RETURNING id, username',
    [cleanedUsername, hashed]
  );

  const user = result.rows[0];
  const token = issueToken(user);

  return { token, user: toAuthPayload(user) };
};

export const signin = async ({ username, password }: Credentials): Promise<AuthResult> => {
  validateUsername(username);
  validatePassword(password);
  const cleanedUsername = normalizeUsername(username);

  const existing = await query<DbUser>('SELECT * FROM users WHERE username = $1', [
    cleanedUsername
  ]);

  if (existing.rowCount === 0) {
    throw badRequest('Invalid credentials');
  }

  const user = existing.rows[0];
  const isMatch = await bcrypt.compare(password, user.password);

  if (!isMatch) {
    throw badRequest('Invalid credentials');
  }

  const token = issueToken(user);
  return { token, user: toAuthPayload(user) };
};
