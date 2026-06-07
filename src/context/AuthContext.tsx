import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { User } from "@/types";

interface AuthCtx {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string, remember: boolean) => Promise<void>;
  logout: () => void;
  updateProfile: (patch: Partial<User>) => void;
}

const Ctx = createContext<AuthCtx | null>(null);

const DEMO_USER: User = {
  id: "u_admin",
  name: "Alex Morgan",
  email: "admin@shopdash.io",
  role: "admin",
  avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&q=80",
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("shopdash.user") || sessionStorage.getItem("shopdash.user");
      if (stored) setUser(JSON.parse(stored));
    } catch {}
    setLoading(false);
  }, []);

  const login = async (email: string, password: string, remember: boolean) => {
    await new Promise((r) => setTimeout(r, 600));
    if (password.length < 6) throw new Error("Invalid credentials");
    const u: User = { ...DEMO_USER, email };
    setUser(u);
    const storage = remember ? localStorage : sessionStorage;
    storage.setItem("shopdash.user", JSON.stringify(u));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("shopdash.user");
    sessionStorage.removeItem("shopdash.user");
  };

  const updateProfile = (patch: Partial<User>) => {
    setUser((u) => {
      if (!u) return u;
      const next = { ...u, ...patch };
      const storage = localStorage.getItem("shopdash.user") ? localStorage : sessionStorage;
      storage.setItem("shopdash.user", JSON.stringify(next));
      return next;
    });
  };

  return <Ctx.Provider value={{ user, loading, login, logout, updateProfile }}>{children}</Ctx.Provider>;
}

export function useAuth() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
