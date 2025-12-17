import { Request, Response, NextFunction } from 'express';
import { searchBooks } from '../services/bookService';

type SearchQuery = {
  query?: string;
  page?: string;
  limit?: string;
};

export const searchBooksController = async (
  req: Request<unknown, unknown, unknown, SearchQuery>,
  res: Response,
  next: NextFunction
) => {
  try {
    const { query: term = '', page = 1, limit } = req.query;
    const data = await searchBooks({ term, page, limit });
    res.json(data);
  } catch (error) {
    next(error);
  }
};
