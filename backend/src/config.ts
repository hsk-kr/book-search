import dotenv from 'dotenv';

dotenv.config();

export const config = {
  port: Number(process.env.PORT) || 4000,
  jwtSecret: process.env.JWT_SECRET || 'super-secret-key',
  tokenExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  saltRounds: Number(process.env.SALT_ROUNDS || 10),
  databaseUrl:
    process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/books',
  defaultPageSize: Number(process.env.PAGE_SIZE || 10)
};
