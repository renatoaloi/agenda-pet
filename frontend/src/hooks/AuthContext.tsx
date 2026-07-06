import { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { apiRequest } from "../services/api";

type User = { id: string; nome: string; email: string; role: "cliente" | "lojista" };
type AuthContextValue = {
  user: User | null;
  loading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<User>;
  logout: () => void;
  refreshUser: () => Promise<void>;
  updatePassword: (novaSenha: string, confirmarSenha: string) => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  async function refreshUser() {
    if (!localStorage.getItem("agendapet.token")) return;
    const current = await apiRequest<User>("/auth/me");
    setUser(current);
  }

  async function login(email: string, password: string) {
    const token = await apiRequest<{ access_token: string }>("/auth/token", {
      method: "POST",
      body: JSON.stringify({ email, password })
    });
    localStorage.setItem("agendapet.token", token.access_token);
    const current = await apiRequest<User>("/auth/me");
    setUser(current);
    return current;
  }

  function logout() {
    localStorage.removeItem("agendapet.token");
    setUser(null);
  }

  async function updatePassword(novaSenha: string, confirmarSenha: string) {
    await apiRequest("/auth/password", {
      method: "PUT",
      body: JSON.stringify({ nova_senha: novaSenha, confirmar_senha: confirmarSenha })
    });
  }

  useEffect(() => {
    refreshUser()
      .catch(logout)
      .finally(() => setLoading(false));
  }, []);

  const value = useMemo(
    () => ({ user, loading, isAuthenticated: Boolean(user), login, logout, refreshUser, updatePassword }),
    [user, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth deve ser usado dentro de AuthProvider");
  return value;
}
