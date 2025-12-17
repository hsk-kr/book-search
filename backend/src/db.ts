import { Pool, QueryResult } from 'pg';
import { config } from './config';
import { sampleBooks } from './data/sampleBooks';

let pool: Pool = new Pool({
  connectionString: config.databaseUrl
});

export const setPool = (customPool: Pool) => {
  pool = customPool;
};

export const getPool = () => pool;
export const query = <T>(text: string, params?: unknown[]): Promise<QueryResult<T>> =>
  pool.query<T>(text, params);

const createTablesSQL = `
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  username VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS books (
  id SERIAL PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  author VARCHAR(255) NOT NULL,
  description TEXT
);

CREATE TABLE IF NOT EXISTS bookmarks (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  book_id INTEGER REFERENCES books(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE (user_id, book_id)
);
`;

const seedBooks = async () => {
  const existing = await query<{ count: string }>('SELECT COUNT(*) FROM books');
  const count = Number(existing?.rows?.[0]?.count || 0);
  if (count > 0) {
    return;
  }

  const insertPromises = sampleBooks.map((book) =>
    query(
      'INSERT INTO books (title, author, description) VALUES ($1, $2, $3)',
      [book.title, book.author, book.description]
    )
  );

  await Promise.all(insertPromises);
};

export const initDb = async () => {
  await query(createTablesSQL);
  await seedBooks();
};
