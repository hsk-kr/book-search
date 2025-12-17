import { beforeEach, describe, expect, it } from 'vitest';
import { setupTestDb } from './helpers/testDb';
import { signin, signup } from '../services/authService';

const credentials = { username: 'tester', password: 'secret123' };

describe('Auth service', () => {
  beforeEach(async () => {
    await setupTestDb();
  });

  it('creates a user with a valid token on signup', async () => {
    const result = await signup(credentials);

    expect(result.user.username).toBe(credentials.username);
    expect(result.user.id).toBeDefined();
    expect(result.token).toBeTypeOf('string');
  });

  it('rejects duplicate usernames', async () => {
    await signup(credentials);
    await expect(signup(credentials)).rejects.toThrow('Username already exists');
  });

  it('allows a user to sign in with correct credentials', async () => {
    await signup(credentials);
    const result = await signin(credentials);

    expect(result.user.username).toBe(credentials.username);
    expect(result.token).toBeTypeOf('string');
  });
});
