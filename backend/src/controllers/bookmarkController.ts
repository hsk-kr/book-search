import { Request, Response, NextFunction } from 'express';
import { bookmarkBook, getBookmarks, unbookmarkBook } from '../services/bookmarkService';
import { unauthorized } from '../utils/errors';

const ensureUser = (req: Request) => {
  if (!req.user) {
    throw unauthorized('Authentication required. Please sign in.');
  }
  return req.user;
};

export const bookmarkController = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = ensureUser(req);
    const { bookId } = req.body || {};
    const book = await bookmarkBook({ userId: user.id, bookId: Number(bookId) });
    res.status(201).json({ message: 'Book bookmarked', book });
  } catch (error) {
    next(error);
  }
};

export const unbookmarkController = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = ensureUser(req);
    const { bookId } = req.params;
    await unbookmarkBook({ userId: user.id, bookId: Number(bookId) });
    res.status(204).send();
  } catch (error) {
    next(error);
  }
};

export const getBookmarksController = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = ensureUser(req);
    const items = await getBookmarks(user.id);
    res.json({ data: items });
  } catch (error) {
    next(error);
  }
};
