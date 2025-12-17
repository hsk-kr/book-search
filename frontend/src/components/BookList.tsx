import type { Book } from '../api/client';

type BookListProps = {
  books?: Book[];
  bookmarkedIds?: number[];
  onBookmark?: (bookId: number) => void;
  onUnbookmark?: (bookId: number) => void;
  isAuthenticated?: boolean;
};

const noop = () => {};

const BookList = ({
  books = [],
  bookmarkedIds = [],
  onBookmark = noop,
  onUnbookmark = noop,
  isAuthenticated = false
}: BookListProps) => {
  const bookmarkedSet = new Set(bookmarkedIds);

  if (!books.length) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white/70 p-8 text-center text-slate-500">
        No books found. Try another keyword.
      </div>
    );
  }

  return (
    <div className="grid gap-5 md:grid-cols-2">
      {books.map((book) => {
        const isBookmarked = bookmarkedSet.has(book.id);
        return (
          <article key={book.id} className="card flex h-full flex-col justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-brand-500">
                {book.author}
              </p>
              <h3 className="mt-2 text-xl font-semibold text-slate-900">{book.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                {book.description || 'Description coming soon.'}
              </p>
            </div>
            <div className="mt-6 flex items-center justify-between">
              <span className="text-xs font-medium uppercase tracking-wide text-slate-400">
                #{String(book.id).padStart(3, '0')}
              </span>
              <button
                type="button"
                className={isBookmarked ? 'btn-ghost' : 'btn-primary'}
                onClick={() => (isBookmarked ? onUnbookmark(book.id) : onBookmark(book.id))}
              >
                {isBookmarked ? 'Unbookmark' : 'Bookmark'}
              </button>
            </div>
            {!isAuthenticated && (
              <p className="mt-4 rounded-xl bg-slate-100 px-3 py-2 text-xs text-slate-500">
                Sign in to manage bookmarks.
              </p>
            )}
          </article>
        );
      })}
    </div>
  );
};

export default BookList;
