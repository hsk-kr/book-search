import { config } from '../config';
import { query } from '../db';

export interface Book {
  id: number;
  title: string;
  author: string;
  description: string | null;
}

interface SearchOptions {
  term?: string;
  page?: number | string;
  limit?: number | string;
}

interface PaginatedResult<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

const clampLimit = (rawLimit?: number | string) => {
  const parsed = Number(rawLimit) || config.defaultPageSize;
  return Math.min(Math.max(parsed, 1), 50);
};

const parsePage = (rawPage?: number | string) => {
  const parsed = Number(rawPage) || 1;
  return Math.max(parsed, 1);
};

export const searchBooks = async ({
  term = '',
  page = 1,
  limit = config.defaultPageSize
}: SearchOptions): Promise<PaginatedResult<Book>> => {
  const currentPage = parsePage(page);
  const pageSize = clampLimit(limit);
  const offset = (currentPage - 1) * pageSize;
  const params = [];
  let whereClause = '';

  if (term && term.trim()) {
    params.push(`%${term.trim().toLowerCase()}%`);
    whereClause = 'WHERE LOWER(title) LIKE $1 OR LOWER(author) LIKE $1';
  }

  params.push(pageSize, offset);

  const booksQuery = `
    SELECT id, title, author, description
    FROM books
    ${whereClause}
    ORDER BY title ASC
    LIMIT $${params.length - 1}
    OFFSET $${params.length}
  `;

  const countQuery = `SELECT COUNT(*) AS count FROM books ${whereClause}`;

  const [booksResult, countResult] = await Promise.all([
    query<Book>(booksQuery, params),
    query<{ count: string }>(countQuery, whereClause ? [params[0]] : [])
  ]);

  const total = Number(countResult.rows[0]?.count || 0);
  const totalPages = Math.max(Math.ceil(total / pageSize), 1);

  return {
    data: booksResult.rows,
    pagination: {
      page: currentPage,
      limit: pageSize,
      total,
      totalPages
    }
  };
};

export const getBookById = async (bookId: number) => {
  const result = await query<Book>(
    'SELECT id, title, author, description FROM books WHERE id = $1',
    [bookId]
  );
  return result.rows[0] || null;
};
