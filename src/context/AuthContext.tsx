import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

interface AuthContextType {
  isAuthenticated: boolean;
  username: string;
  login: (u: string, p: string) => { success: boolean; error?: string };
  logout: () => void;
  updateCredentials: (newUsername: string, newPassword?: string) => boolean;
  autoLogoutMinutes: number;
  setAutoLogoutMinutes: (m: number) => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

const AUTH_STORAGE_KEY = 'lailatil_auth_session';
const CRED_STORAGE_KEY = 'lailatil_auth_creds';
const SETTINGS_KEY = 'lailatil_auth_settings';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return localStorage.getItem(AUTH_STORAGE_KEY) === 'true';
  });

  const [creds, setCreds] = useState<{ username: string; passwordHash: string }>(() => {
    const saved = localStorage.getItem(CRED_STORAGE_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Failed to parse saved credentials', e);
      }
    }
    // Default credentials
    return { username: 'admin', passwordHash: 'lailatil2025' };
  });

  const [autoLogoutMinutes, setAutoLogoutMinutesState] = useState<number>(() => {
    const saved = localStorage.getItem(SETTINGS_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return parsed.autoLogoutMinutes ?? 30;
      } catch (e) {
        // ignore
      }
    }
    return 30;
  });

  const login = (u: string, p: string) => {
    const trimmedUser = u.trim();
    if (trimmedUser === creds.username && p === creds.passwordHash) {
      setIsAuthenticated(true);
      localStorage.setItem(AUTH_STORAGE_KEY, 'true');
      return { success: true };
    }
    return { success: false, error: 'Invalid username or password' };
  };

  const logout = useCallback(() => {
    setIsAuthenticated(false);
    localStorage.removeItem(AUTH_STORAGE_KEY);
  }, []);

  const updateCredentials = (newUsername: string, newPassword?: string) => {
    const trimmed = newUsername.trim();
    if (!trimmed) return false;
    const newCreds = {
      username: trimmed,
      passwordHash: newPassword && newPassword.length > 0 ? newPassword : creds.passwordHash,
    };
    setCreds(newCreds);
    localStorage.setItem(CRED_STORAGE_KEY, JSON.stringify(newCreds));
    return true;
  };

  const setAutoLogoutMinutes = (m: number) => {
    setAutoLogoutMinutesState(m);
    localStorage.setItem(SETTINGS_KEY, JSON.stringify({ autoLogoutMinutes: m }));
  };

  // Inactivity Auto Logout
  useEffect(() => {
    if (!isAuthenticated || autoLogoutMinutes <= 0) return;

    let timeoutId: NodeJS.Timeout;

    const resetTimer = () => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        logout();
      }, autoLogoutMinutes * 60 * 1000);
    };

    const events = ['mousemove', 'keydown', 'click', 'scroll', 'touchstart'];
    events.forEach((evt) => window.addEventListener(evt, resetTimer));

    resetTimer();

    return () => {
      clearTimeout(timeoutId);
      events.forEach((evt) => window.removeEventListener(evt, resetTimer));
    };
  }, [isAuthenticated, autoLogoutMinutes, logout]);

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated,
        username: creds.username,
        login,
        logout,
        updateCredentials,
        autoLogoutMinutes,
        setAutoLogoutMinutes,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
