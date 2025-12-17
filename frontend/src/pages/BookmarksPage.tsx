import { useEffect, useState } from 'react';
import BookList from '../components/BookList';
import { bookmarkApi, type Book } from '../api/client';
import { useAuth } from '../context/AuthContext';

const BookmarksPage = () => {
  const { token, isAuthenticated } = useAuth();
  const [books, setBooks] = useState<Book[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchBookmarks = async () => {
      try {
        const response = await bookmarkApi.list(token);
        setBooks(response.data);
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Unable to load bookmarks';
        setError(message);
      }
    };

    fetchBookmarks();
  }, [token]);

  const handleRemove = async (bookId: number) => {
    try {
      await bookmarkApi.remove(bookId, token);
      setBooks((prev) => prev.filter((book) => book.id !== bookId));
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to remove bookmark';
      setError(message);
    }
  };

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-2">
        <p className="text-sm font-semibold uppercase tracking-wide text-brand-500">Bookmarks</p>
        <h2 className="text-3xl font-semibold text-slate-900">Saved titles</h2>
        <p className="text-sm text-slate-500">
          Every bookmarked book syncs with your account so you can revisit notes anywhere.
        </p>
      </div>
      {error && <p className="text-sm text-rose-600">{error}</p>}
      <BookList
        books={books}
        bookmarkedIds={books.map((book) => book.id)}
        isAuthenticated={isAuthenticated}
        onUnbookmark={handleRemove}
      />
    </section>
  );
};

export default BookmarksPage;
