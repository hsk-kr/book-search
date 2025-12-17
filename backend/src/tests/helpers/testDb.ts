import { newDb, IMemoryDb } from 'pg-mem';
import { Pool } from 'pg';
import { initDb, setPool } from '../../db';

export const setupTestDb = async (): Promise<{ db: IMemoryDb; pool: Pool }> => {
  const db = newDb();
  const adapter = db.adapters.createPg();
  const pool: Pool = new adapter.Pool();
  setPool(pool);
  await initDb();
  return { db, pool };
};
