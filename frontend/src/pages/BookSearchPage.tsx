import { FormEvent, useEffect, useMemo, useState, useEffectEvent } from "react";
import { useNavigate } from "react-router-dom";
import BookList from "../components/BookList";
import {
  bookApi,
  bookmarkApi,
  type Book,
  type PaginatedBooks,
} from "../api/client";
import { useAuth } from "../context/AuthContext";

const LIMIT = 6;

const getErrorStatus = (err: unknown) => {
  if (typeof err === "object" && err !== null && "status" in err) {
    const statusValue = (err as { status?: number }).status;
    return typeof statusValue === "number" ? statusValue : undefined;
  }
  return undefined;
};

const BookSearchPage = () => {
  const [input, setInput] = useState("");
  const [query, setQuery] = useState("");
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState<PaginatedBooks["pagination"]>({
    page: 1,
    limit: LIMIT,
    totalPages: 1,
    total: 0,
  });
  const [bookmarks, setBookmarks] = useState<Book[]>([]);
  const navigate = useNavigate();
  const { token, isAuthenticated } = useAuth();

  const bookmarkIds = useMemo(
    () => bookmarks.map((book) => book.id),
    [bookmarks],
  );

  const fetchBooks = useEffectEvent(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await bookApi.search({ query, page, limit: LIMIT });
      setBooks(response.data);
      setPagination(response.pagination);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to search books";
      setError(message);
    } finally {
      setLoading(false);
    }
  });

  useEffect(() => {
    fetchBooks();
  }, []);

  useEffect(() => {
    const fetchBookmarks = async () => {
      if (!isAuthenticated) {
        setBookmarks([]);
        return;
      }
      try {
        const response = await bookmarkApi.list(token);
        setBookmarks(response.data);
      } catch (err) {
        const status = getErrorStatus(err);
        if (status === 401) {
          navigate("/login");
        }
      }
    };

    fetchBookmarks();
  }, [isAuthenticated, token, navigate]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPage(1);
    setQuery(input);
  };

  const requireAuth = () => {
    navigate("/login");
  };

  const handleBookmark = async (bookId: number) => {
    if (!isAuthenticated) {
      requireAuth();
      return;
    }

    try {
      await bookmarkApi.add(bookId, token);
      const updated = await bookmarkApi.list(token);
      setBookmarks(updated.data);
    } catch (err) {
      const status = getErrorStatus(err);
      if (status === 401) {
        requireAuth();
      } else {
        const message =
          err instanceof Error ? err.message : "Unable to bookmark the book";
        setError(message);
      }
    }
  };

  const handleUnbookmark = async (bookId: number) => {
    if (!isAuthenticated) {
      requireAuth();
      return;
    }

    try {
      await bookmarkApi.remove(bookId, token);
      setBookmarks((prev) => prev.filter((book) => book.id === bookId));
    } catch (err) {
      const status = getErrorStatus(err);
      if (status === 401) {
        requireAuth();
      } else {
        const message =
          err instanceof Error ? err.message : "Unable to remove bookmark";
        setError(message);
      }
    }
  };

  return (
    <section className="space-y-8">
      <div className="card bg-gradient-to-br from-brand-50 via-white to-white">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-brand-600">
              Explore the library
            </p>
            <h1 className="mt-2 text-3xl font-semibold text-slate-900">
              Search highly-rated tech & product books
            </h1>
            <p className="mt-2 text-base text-slate-600">
              Enter a keyword to find your next read, then bookmark it to
              revisit later.
            </p>
          </div>
          <div className="rounded-2xl border border-white/60 bg-white/70 p-4 text-sm text-slate-500 shadow-inner">
            <p className="font-medium text-slate-900">Bookmarks synced</p>
            <p>Save titles that inspire you and revisit them on any device.</p>
          </div>
        </div>

        <form
          className="mt-8 flex flex-col gap-3 md:flex-row"
          onSubmit={handleSubmit}
        >
          <label className="sr-only" htmlFor="query">
            Search books
          </label>
          <input
            id="query"
            type="text"
            placeholder="Try “Clean Code”, “Startup”, “Design”..."
            value={input}
            className="input"
            onChange={(event) => setInput(event.target.value)}
          />
          <button type="submit" className="btn-primary md:self-stretch">
            Search
          </button>
        </form>
        {error && <p className="mt-3 text-sm text-rose-600">{error}</p>}
      </div>

      {loading ? (
        <div className="card flex items-center gap-3 text-slate-500">
          <span className="h-3 w-3 animate-pulse rounded-full bg-brand-500" />
          Searching books...
        </div>
      ) : (
        <BookList
          books={books}
          bookmarkedIds={bookmarkIds}
          isAuthenticated={isAuthenticated}
          onBookmark={handleBookmark}
          onUnbookmark={handleUnbookmark}
        />
      )}

      {pagination.total > LIMIT && (
        <div className="flex flex-wrap items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600 shadow-sm">
          <p>
            Showing page {pagination.page} of {pagination.totalPages} (
            {pagination.total} results)
          </p>
          <div className="flex gap-3">
            <button
              type="button"
              className="btn-ghost"
              onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
            >
              Previous
            </button>
            <button
              type="button"
              className="btn-primary"
              onClick={() => setPage((prev) => prev + 1)}
            >
              Next
            </button>
          </div>
        </div>
      )}
    </section>
  );
};

export default BookSearchPage;
