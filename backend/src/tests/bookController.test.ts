import type { Request, Response, NextFunction } from 'express';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { searchBooksController } from '../controllers/bookController';
import { setupTestDb } from './helpers/testDb';

describe('Book controller', () => {
  beforeAll(async () => {
    await setupTestDb();
  });

  it('returns paginated results for a search term', async () => {
    const req = {
      query: { query: 'code', limit: '5', page: '1' }
    } as unknown as Request;
    const res = {
      json: vi.fn().mockReturnThis()
    } as unknown as Response;
    const next = vi.fn() as unknown as NextFunction;

    await searchBooksController(req, res, next);

    expect(res.json).toHaveBeenCalled();
    const payload = res.json.mock.calls[0][0];
    expect(payload.data.length).toBeGreaterThan(0);
    expect(payload.pagination.page).toBe(1);
    expect(payload.pagination.limit).toBe(5);
    expect(next).not.toHaveBeenCalled();
  });
});
