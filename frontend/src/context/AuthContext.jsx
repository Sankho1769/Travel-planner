import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { authApi } from "../api/authApi.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true); // true while bootstrapping session

  useEffect(() => {
    // On first load there's no access token in memory, only the httpOnly
    // refresh cookie (if any). Try to silently exchange it for a fresh
    // access token so a page refresh doesn't log the user out.
    async function bootstrap() {
      try {
        const { data } = await authApi.refresh();
        localStorage.setItem("accessToken", data.data.accessToken);
        const me = await authApi.me();
        setUser(me.data.data.user);
      } catch {
        localStorage.removeItem("accessToken");
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    }
    bootstrap();
  }, []);

  async function login(credentials) {
    const { data } = await authApi.login(credentials);
    localStorage.setItem("accessToken", data.data.accessToken);
    setUser(data.data.user);
    return data.data.user;
  }

  async function register(payload) {
    const { data } = await authApi.register(payload);
    localStorage.setItem("accessToken", data.data.accessToken);
    setUser(data.data.user);
    return data.data.user;
  }

  async function logout() {
    try {
      await authApi.logout();
    } finally {
      localStorage.removeItem("accessToken");
      setUser(null);
    }
  }

  function updateUser(patch) {
    setUser((current) => (current ? { ...current, ...patch } : current));
  }

  const value = useMemo(
    () => ({ user, isLoading, isAuthenticated: Boolean(user), login, register, logout, updateUser }),
    [user, isLoading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}
