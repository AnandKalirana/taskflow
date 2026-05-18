import { createContext, useContext, useState, useCallback } from 'react';
import { authService } from '../services/auth.service';

const AuthContext = createContext(null);

// =========================
// SAFE STORAGE HELPERS
// =========================
const getStoredUser = () => {
  try {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  } catch {
    return null;
  }
};

const getStoredToken = () => {
  try {
    return localStorage.getItem('token');
  } catch {
    return null;
  }
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(getStoredUser);
  const [token, setToken] = useState(getStoredToken);

  const isAuthenticated = !!token;

  // =========================
  // INTERNAL AUTH SETTER (IMPORTANT)
  // =========================
  const setAuth = ({ user, token }) => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));

    setUser(user);
    setToken(token);
  };

  // =========================
  // LOGIN (EMAIL/PASSWORD)
  // =========================
  const login = useCallback(async (credentials) => {
    const res = await authService.login(credentials);

    const payload = res?.data?.data || res?.data;

    const user = payload?.user;
    const token = payload?.token;

    if (!user || !token) {
      throw new Error('Invalid login response');
    }

    setAuth({ user, token });

    return user;
  }, []);

  // =========================
  // REGISTER
  // =========================
  const register = useCallback(async (userData) => {
    const res = await authService.register(userData);

    const payload = res?.data?.data || res?.data;

    const user = payload?.user;
    const token = payload?.token;

    if (!user || !token) {
      throw new Error('Invalid register response');
    }

    setAuth({ user, token });

    return user;
  }, []);

  // =========================
  // GOOGLE LOGIN (FIXED FLOW)
  // =========================
  const googleLogin = useCallback(async (googleToken) => {
    const res = await authService.googleLogin(googleToken);

    const payload = res?.data?.data || res?.data;

    const user = payload?.user;
    const token = payload?.token;

    if (!user || !token) {
      throw new Error('Invalid Google login response');
    }

    setAuth({ user, token });

    return user;
  }, []);

  // =========================
  // LOGOUT
  // =========================
  const logout = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');

    setUser(null);
    setToken(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated,
        login,
        register,
        googleLogin,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};