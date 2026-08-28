// src/context/AuthProvider.jsx
import React, { createContext, useEffect, useState } from "react";
import { loginApi, logoutApi, getProfileApi } from "../api/auth";

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState("idle"); // idle | loading | authenticated | unauthenticated

  useEffect(() => {
    // try to load profile on mount (session cookie or token)
    let mounted = true;
    (async () => {
      setStatus("loading");
      try {
        const profile = await getProfileApi();
        if (!mounted) return;
        setUser(profile);
        setStatus("authenticated");
      } catch {
        if (!mounted) return;
        setUser(null);
        setStatus("unauthenticated");
      }
    })();
    return () => { mounted = false; };
  }, []);

  async function login(credentials) {
    setStatus("loading");
    try {
      await loginApi(credentials); // server sets cookie or returns token
      const profile = await getProfileApi();
      setUser(profile);
      setStatus("authenticated");
      return { ok: true };
    } catch (err) {
      setUser(null);
      setStatus("unauthenticated");
      return { ok: false, error: err.message || err };
    }
  }

  async function logout() {
    try {
      await logoutApi();
    } finally {
      setUser(null);
      setStatus("unauthenticated");
    }
  }

  return (
    <AuthContext.Provider value={{ user, status, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
