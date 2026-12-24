import { createContext, useContext, useEffect, useState } from "react";
import { api } from "../api/api.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // On first load, ask the backend who is logged in (uses the cookie).
  useEffect(() => {
    api("/auth/me")
      .then((data) => setUser(data.user))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  async function login(email, password) {
    await api("/auth/login", { method: "POST", body: { email, password } });
    // The login response has no created_at, so load the full profile.
    const data = await api("/auth/me");
    setUser(data.user);
    return data.user;
  }

  // formData holds name, email, password and the avatar file.
  async function register(formData) {
    return api("/auth/register", { method: "POST", body: formData });
  }

  async function logout() {
    try {
      await api("/auth/logout", { method: "POST" });
    } finally {
      setUser(null);
    }
  }

  // Reload the user from the server (for example after earning XP).
  async function refreshUser() {
    const data = await api("/auth/me");
    setUser(data.user);
    return data.user;
  }

  // Replace the user with fresh data we already have.
  function updateUser(nextUser) {
    setUser(nextUser);
  }

  return (
    <AuthContext.Provider
      value={{ user, loading, login, register, logout, refreshUser, updateUser }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  return useContext(AuthContext);
}