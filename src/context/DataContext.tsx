import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Product, Order, Customer, AppNotification, OrderStatus } from "@/types";
import { generateProducts, generateCustomers, generateOrders, generateNotifications } from "@/lib/mock-data";

interface DataCtx {
  products: Product[];
  orders: Order[];
  customers: Customer[];
  notifications: AppNotification[];
  // products
  addProduct: (p: Omit<Product, "id" | "createdAt">) => void;
  updateProduct: (id: string, patch: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  // orders
  updateOrderStatus: (id: string, status: OrderStatus) => void;
  deleteOrder: (id: string) => void;
  // customers
  deleteCustomer: (id: string) => void;
  // notifications
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  pushNotification: (n: Omit<AppNotification, "id" | "createdAt" | "read">) => void;
  resetData: () => void;
}

const Ctx = createContext<DataCtx | null>(null);

const STORAGE_KEY = "shopdash.data.v1";

interface Persisted {
  products: Product[];
  orders: Order[];
  customers: Customer[];
  notifications: AppNotification[];
}

function load(): Persisted {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  const products = generateProducts();
  const customers = generateCustomers();
  const orders = generateOrders(products, customers);
  const notifications = generateNotifications();
  return { products, orders, customers, notifications };
}

export function DataProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<Persisted>(() => load());

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const value = useMemo<DataCtx>(() => ({
    ...state,
    addProduct: (p) =>
      setState((s) => ({
        ...s,
        products: [
          { ...p, id: `p_${Math.random().toString(36).slice(2, 10)}`, createdAt: new Date().toISOString() },
          ...s.products,
        ],
      })),
    updateProduct: (id, patch) =>
      setState((s) => ({ ...s, products: s.products.map((p) => (p.id === id ? { ...p, ...patch } : p)) })),
    deleteProduct: (id) => setState((s) => ({ ...s, products: s.products.filter((p) => p.id !== id) })),
    updateOrderStatus: (id, status) =>
      setState((s) => ({ ...s, orders: s.orders.map((o) => (o.id === id ? { ...o, status } : o)) })),
    deleteOrder: (id) => setState((s) => ({ ...s, orders: s.orders.filter((o) => o.id !== id) })),
    deleteCustomer: (id) => setState((s) => ({ ...s, customers: s.customers.filter((c) => c.id !== id) })),
    markNotificationRead: (id) =>
      setState((s) => ({ ...s, notifications: s.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)) })),
    markAllNotificationsRead: () =>
      setState((s) => ({ ...s, notifications: s.notifications.map((n) => ({ ...n, read: true })) })),
    pushNotification: (n) =>
      setState((s) => ({
        ...s,
        notifications: [
          { ...n, id: `n_${Math.random().toString(36).slice(2, 8)}`, createdAt: new Date().toISOString(), read: false },
          ...s.notifications,
        ],
      })),
    resetData: () => {
      localStorage.removeItem(STORAGE_KEY);
      setState(load());
    },
  }), [state]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useData() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useData must be used inside DataProvider");
  return ctx;
}
