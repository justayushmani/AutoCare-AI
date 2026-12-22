import { createContext, useCallback, useContext, useEffect, useState } from "react";
import * as authService from "../services/authService.js";
import { extractApiError } from "../utils/validation.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [authenticated, setAuthenticated] = useState(false);
  const [authSupported, setAuthSupported] = useState(true);
  const [checkingSession, setCheckingSession] = useState(true);
  const [authModalOpen, setAuthModalOpen] = useState(false);

  const refreshSession = useCallback(async () => {
    setCheckingSession(true);
    try {
      // Probe without credentials first so backends using wildcard CORS (e.g. older deployments)
      // return 404 cleanly without triggering a browser CORS error.
      await authService.probeSessionSupport();
    } catch (probeErr) {
      const status = probeErr?.response?.status;
      if (!probeErr?.response || status === 404) {
        setAuthSupported(false);
        setUser(null);
        setAuthenticated(false);
        setCheckingSession(false);
        return false;
      }
      // 401 means /api/auth/session exists and supports cookie authentication
    }

    setAuthSupported(true);
    try {
      const res = await authService.getSession();
      if (res?.authenticated) {
        setUser(res.user);
        setAuthenticated(true);
        return true;
      }
      setUser(null);
      setAuthenticated(false);
      return false;
    } catch {
      setUser(null);
      setAuthenticated(false);
      return false;
    } finally {
      setCheckingSession(false);
    }
  }, []);

  useEffect(() => {
    refreshSession();
  }, [refreshSession]);

  useEffect(() => {
    const handleUnauthorized = () => {
      setUser(null);
      setAuthenticated(false);
    };
    window.addEventListener("autocare:unauthorized", handleUnauthorized);
    return () => window.removeEventListener("autocare:unauthorized", handleUnauthorized);
  }, []);

  const login = useCallback(async ({ username, password }) => {
    try {
      const res = await authService.login({ username, password });
      setUser(res.user);
      setAuthenticated(true);
      setAuthModalOpen(false);
      return { success: true, user: res.user };
    } catch (error) {
      return {
        success: false,
        message: extractApiError(error, "Authentication failed")
      };
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } finally {
      setUser(null);
      setAuthenticated(false);
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        authenticated,
        authSupported,
        checkingSession,
        authModalOpen,
        setAuthModalOpen,
        login,
        logout,
        refreshSession
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
