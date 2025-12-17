import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import LoginPage from '../pages/LoginPage';
import { AuthContext, type AuthContextValue } from '../context/AuthContext';
import { authApi } from '../api/client';

vi.mock('../api/client', async () => {
  const actual = await vi.importActual<typeof import('../api/client')>('../api/client');
  return {
    ...actual,
    authApi: {
      ...actual.authApi,
      signin: vi.fn()
    }
  };
});

describe('LoginPage', () => {
  it('submits credentials and calls auth api', async () => {
    const signinMock = vi.mocked(authApi.signin);
    signinMock.mockResolvedValue({ token: '123', user: { id: 1, username: 'demo' } });
    const login = vi.fn();
    const logout = vi.fn();

    const mockContext: AuthContextValue = {
      token: null,
      user: null,
      isAuthenticated: false,
      login,
      logout
    };

    render(
      <AuthContext.Provider value={mockContext}>
        <BrowserRouter>
          <LoginPage />
        </BrowserRouter>
      </AuthContext.Provider>
    );

    await userEvent.type(screen.getByLabelText(/username/i), 'demo');
    await userEvent.type(screen.getByLabelText(/password/i), 'password');
    await userEvent.click(screen.getByRole('button', { name: /sign in/i }));

    expect(signinMock).toHaveBeenCalledWith({ username: 'demo', password: 'password' });
    await waitFor(() => {
      expect(login).toHaveBeenCalledWith({ token: '123', user: { id: 1, username: 'demo' } });
    });
  });
});
