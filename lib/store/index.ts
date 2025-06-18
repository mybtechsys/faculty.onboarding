import { create } from "zustand";
import { devtools } from "zustand/middleware";

// Auth Store
interface AuthState {
  user: any | null;
  token: string | null;
  isAuthenticated: boolean;
  setAuth: (user: any, token: string) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  devtools(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      setAuth: (user, token) => set({ user, token, isAuthenticated: true }),
      logout: () => {
        localStorage.removeItem("authToken");
        set({ user: null, token: null, isAuthenticated: false });
      },
    }),
    { name: "auth-store" }
  )
);

// UI Store
interface UIState {
  isLoading: boolean;
  error: string | null;
  theme: "light" | "dark";
  sidebarOpen: boolean;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setTheme: (theme: "light" | "dark") => void;
  setSidebarOpen: (open: boolean) => void;
}

export const useUIStore = create<UIState>()(
  devtools(
    (set) => ({
      isLoading: false,
      error: null,
      theme: "light",
      sidebarOpen: true,
      setLoading: (loading) => set({ isLoading: loading }),
      setError: (error) => set({ error }),
      setTheme: (theme) => set({ theme }),
      setSidebarOpen: (open) => set({ sidebarOpen: open }),
    }),
    { name: "ui-store" }
  )
);

// Table Store for managing table states
interface TableState {
  pagination: {
    pageIndex: number;
    pageSize: number;
  };
  sorting: Array<{ id: string; desc: boolean }>;
  columnFilters: Array<{ id: string; value: unknown }>;
  globalFilter: string;
  setPagination: (pagination: { pageIndex: number; pageSize: number }) => void;
  setSorting: (sorting: Array<{ id: string; desc: boolean }>) => void;
  setColumnFilters: (filters: Array<{ id: string; value: unknown }>) => void;
  setGlobalFilter: (filter: string) => void;
  resetTableState: () => void;
}

export const useTableStore = create<TableState>()(
  devtools(
    (set) => ({
      pagination: { pageIndex: 0, pageSize: 10 },
      sorting: [],
      columnFilters: [],
      globalFilter: "",
      setPagination: (pagination) => set({ pagination }),
      setSorting: (sorting) => set({ sorting }),
      setColumnFilters: (columnFilters) => set({ columnFilters }),
      setGlobalFilter: (globalFilter) => set({ globalFilter }),
      resetTableState: () =>
        set({
          pagination: { pageIndex: 0, pageSize: 10 },
          sorting: [],
          columnFilters: [],
          globalFilter: "",
        }),
    }),
    { name: "table-store" }
  )
);
