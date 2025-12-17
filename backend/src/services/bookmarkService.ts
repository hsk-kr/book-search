import { query } from '../db';
import { badRequest, notFound } from '../utils/errors';
import { Book, getBookById } from './bookService';

interface BookmarkPayload {
  userId: number;
  bookId?: number;
}

export const bookmarkBook = async ({ userId, bookId }: BookmarkPayload): Promise<Book> => {
  if (!bookId) {
    throw badRequest('Book id is required');
  }

  const book = await getBookById(bookId);
  if (!book) {
    throw notFound('Book not found');
  }

  await query(
    'INSERT INTO bookmarks (user_id, book_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
    [userId, bookId]
  );

  return book;
};

export const unbookmarkBook = async ({ userId, bookId }: BookmarkPayload) => {
  if (!bookId) {
    throw badRequest('Book id is required');
  }

  await query('DELETE FROM bookmarks WHERE user_id = $1 AND book_id = $2', [
    userId,
    bookId
  ]);
};

export const getBookmarks = async (userId: number) => {
  const result = await query<Book>(
    `SELECT books.id, books.title, books.author, books.description
     FROM bookmarks
     INNER JOIN books ON books.id = bookmarks.book_id
     WHERE bookmarks.user_id = $1
     ORDER BY bookmarks.created_at DESC`,
    [userId]
  );

  return result.rows;
};
