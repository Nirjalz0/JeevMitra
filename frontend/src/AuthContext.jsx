import { createContext, useContext, useEffect, useState } from 'react';

import {
  fetchMe,
  getStoredUser,
  loginUser,
  logoutUser,
  saveUser,
  tokens,
} from './api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {

  const [user, setUser] = useState(getStoredUser());
  const [loading, setLoading] = useState(true);

  // Restore and verify the saved login session.
  useEffect(() => {

    let cancelled = false;

    async function restore() {

      if (!tokens.access && !tokens.refresh) {
        setUser(null);
        setLoading(false);
        return;
      }

      try {

        const me = await fetchMe();

        if (!cancelled) {
          setUser(me);
          saveUser(me);
        }

      } catch (error) {

        if (!cancelled && error.status === 401) {
          tokens.clear();
          setUser(null);
        }

      } finally {

        if (!cancelled) {
          setLoading(false);
        }

      }
    }

    restore();

    return () => {
      cancelled = true;
    };

  }, []);

  // Listen for expired sessions.
  useEffect(() => {

    function handleExpiredSession() {
      tokens.clear();
      setUser(null);
    }

    window.addEventListener('auth-expired', handleExpiredSession);

    return () => {
      window.removeEventListener('auth-expired', handleExpiredSession);
    };

  }, []);

  // Login
  async function login(username, password) {

    const loggedIn = await loginUser(username, password);

    setUser(loggedIn);

    return loggedIn;
  }

  // Logout
  async function logout() {

    await logoutUser();

    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}