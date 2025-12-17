import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import BookList from '../components/BookList';

describe('BookList component', () => {
  it('calls the correct handlers when bookmarking and unbookmarking', async () => {
    const handleBookmark = vi.fn();
    const handleUnbookmark = vi.fn();

    render(
      <BookList
        books={[
          { id: 1, title: 'Clean Code', author: 'Robert C. Martin', description: 'A classic.' },
          { id: 2, title: 'Refactoring', author: 'Martin Fowler', description: 'Improve design.' }
        ]}
        bookmarkedIds={[2]}
        isAuthenticated
        onBookmark={handleBookmark}
        onUnbookmark={handleUnbookmark}
      />
    );

    const bookmarkButton = screen.getByRole('button', { name: /^bookmark$/i });
    bookmarkButton.click();
    expect(handleBookmark).toHaveBeenCalledWith(1);

    const unbookmarkButton = screen.getByRole('button', { name: /unbookmark/i });
    unbookmarkButton.click();
    expect(handleUnbookmark).toHaveBeenCalledWith(2);
  });
});
