"use client";

import { createContext, useContext, useState, useEffect } from "react";
import { parseUserFromToken } from "@/utils/jwt";
import api from "@/services/api";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check local storage for existing token on mount
    const savedToken = localStorage.getItem("token");
    if (savedToken) {
      const decodedUser = parseUserFromToken(savedToken);
      if (decodedUser && decodedUser.exp * 1000 > Date.now()) {
        setToken(savedToken);
        setUser(decodedUser);
        // Configure Axios authorization header
        api.defaults.headers.common["Authorization"] = `Bearer ${savedToken}`;
      } else {
        localStorage.removeItem("token");
        delete api.defaults.headers.common["Authorization"];
      }
    }
    setLoading(false);
  }, []);

  const login = (jwtToken) => {
    localStorage.setItem("token", jwtToken);
    const decodedUser = parseUserFromToken(jwtToken);
    setToken(jwtToken);
    setUser(decodedUser);
    api.defaults.headers.common["Authorization"] = `Bearer ${jwtToken}`;
  };

  const logout = () => {
    localStorage.removeItem("token");
    setToken(null);
    setUser(null);
    delete api.defaults.headers.common["Authorization"];
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}