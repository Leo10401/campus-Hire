import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import api, { setUnauthorizedHandler } from '../services/api.js';

const DEMO_USERS = {
  student: {
    id: 'demo-student-1',
    name: 'Aarav Sharma',
    email: 'aarav.student@campushire.edu',
    role: 'student',
    premiumScanCredits: 0,
  },
  admin: {
    id: 'demo-admin-1',
    name: 'Dr. Meera Nair',
    email: 'placement.officer@campushire.edu',
    role: 'admin',
    premiumScanCredits: 0,
  },
};

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // Ignore network errors when clearing local demo/offline session
    } finally {
      setUser(null);
    }
  }, []);

  const loginAsDemoRole = useCallback((role) => {
    const demoUser = DEMO_USERS[role];
    if (!demoUser) return null;
    setUser(demoUser);
    return demoUser;
  }, []);

  const loginWithEmail = useCallback(async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    setUser(res.data.user);
    return res.data.user;
  }, []);

  const registerAccount = useCallback(async ({ name, email, password }) => {
    const res = await api.post('/auth/register', { name, email, password });
    setUser(res.data.user);
    return res.data.user;
  }, []);

  const loginWithGoogle = useCallback(async (credential) => {
    const res = await api.post('/auth/google', { credential });
    setUser(res.data.user);
    return res.data.user;
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const res = await api.get('/auth/me');
      setUser(res.data.user);
      return res.data.user;
    } catch {
      return null;
    }
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      setUser(null);
    });

    let active = true;
    api
      .get('/auth/me')
      .then((res) => {
        if (!active) return;
        setUser(res.data.user);
      })
      .catch(() => {
        // Expected when guest is unauthenticated or backend is offline
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
      setUnauthorizedHandler(null);
    };
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      loginAsDemoRole,
      loginWithEmail,
      registerAccount,
      loginWithGoogle,
      refreshUser,
      logout,
    }),
    [
      user,
      loading,
      loginAsDemoRole,
      loginWithEmail,
      registerAccount,
      loginWithGoogle,
      refreshUser,
      logout,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
