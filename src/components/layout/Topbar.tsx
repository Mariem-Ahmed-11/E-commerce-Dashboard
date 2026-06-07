import { useMemo, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { Bell, Menu, Moon, Search, Sun, Check, LogOut, User as UserIcon } from "lucide-react";
import { useTheme } from "@/context/ThemeContext";
import { useAuth } from "@/context/AuthContext";
import { useData } from "@/context/DataContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel,
  DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Badge } from "@/components/ui/badge";
import { formatRelative } from "@/utils/format";
import { cn } from "@/lib/utils";

export function Topbar({ onMenuClick }: { onMenuClick: () => void }) {
  const { theme, toggle } = useTheme();
  const { user, logout } = useAuth();
  const { notifications, markNotificationRead, markAllNotificationsRead, products, orders, customers } = useData();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);

  const unread = notifications.filter((n) => !n.read).length;

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return null;
    return {
      products: products.filter((p) => p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q)).slice(0, 4),
      orders: orders.filter((o) => o.id.toLowerCase().includes(q) || o.customerName.toLowerCase().includes(q)).slice(0, 4),
      customers: customers.filter((c) => c.name.toLowerCase().includes(q) || c.email.toLowerCase().includes(q)).slice(0, 4),
    };
  }, [query, products, orders, customers]);

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-2 border-b border-border bg-background/80 px-4 backdrop-blur-md lg:px-6">
      <Button variant="ghost" size="icon" className="lg:hidden" onClick={onMenuClick} aria-label="Menu">
        <Menu className="h-5 w-5" />
      </Button>

      <Popover open={open && !!results} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <div className="relative w-full max-w-md">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search products, orders, customers…"
              value={query}
              onChange={(e) => { setQuery(e.target.value); setOpen(true); }}
              onFocus={() => setOpen(true)}
              className="h-10 pl-9"
            />
          </div>
        </PopoverTrigger>
        <PopoverContent align="start" className="w-[min(36rem,90vw)] p-0">
          {results && (
            <div className="max-h-[60vh] overflow-y-auto p-2 text-sm">
              {(["products", "orders", "customers"] as const).map((k) => {
                const list = results[k];
                if (!list.length) return null;
                return (
                  <div key={k} className="mb-2">
                    <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{k}</div>
                    {list.map((item: { id: string; name?: string; email?: string; customerName?: string }) => (
                      <button
                        key={item.id}
                        onClick={() => {
                          if (k === "products") navigate({ to: "/products" });
                          if (k === "orders") navigate({ to: "/orders/$orderId", params: { orderId: item.id } });
                          if (k === "customers") navigate({ to: "/customers/$customerId", params: { customerId: item.id } });
                          setOpen(false); setQuery("");
                        }}
                        className="flex w-full items-center justify-between rounded-md px-2 py-2 hover:bg-accent"
                      >
                        <span className="truncate">{item.name || item.customerName || item.email}</span>
                        <span className="ml-2 truncate text-xs text-muted-foreground">{item.email || item.id}</span>
                      </button>
                    ))}
                  </div>
                );
              })}
              {!results.products.length && !results.orders.length && !results.customers.length && (
                <div className="px-2 py-6 text-center text-muted-foreground">No results for "{query}"</div>
              )}
            </div>
          )}
        </PopoverContent>
      </Popover>

      <div className="ml-auto flex items-center gap-1">
        <Button variant="ghost" size="icon" onClick={toggle} aria-label="Toggle theme">
          {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
        </Button>

        <Popover>
          <PopoverTrigger asChild>
            <Button variant="ghost" size="icon" className="relative" aria-label="Notifications">
              <Bell className="h-5 w-5" />
              {unread > 0 && (
                <span className="absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-bold text-destructive-foreground">
                  {unread}
                </span>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent align="end" className="w-80 p-0">
            <div className="flex items-center justify-between border-b border-border p-3">
              <div className="text-sm font-semibold">Notifications</div>
              <Button variant="ghost" size="sm" className="h-7 text-xs" onClick={markAllNotificationsRead}>
                <Check className="mr-1 h-3 w-3" /> Mark all read
              </Button>
            </div>
            <div className="max-h-96 divide-y divide-border overflow-y-auto">
              {notifications.length === 0 && <div className="p-6 text-center text-sm text-muted-foreground">All caught up!</div>}
              {notifications.map((n) => (
                <button
                  key={n.id}
                  onClick={() => markNotificationRead(n.id)}
                  className={cn("flex w-full items-start gap-3 p-3 text-left hover:bg-accent/40", !n.read && "bg-accent/20")}
                >
                  <span className={cn(
                    "mt-1 h-2 w-2 shrink-0 rounded-full",
                    n.type === "success" && "bg-success",
                    n.type === "warning" && "bg-warning",
                    n.type === "error" && "bg-destructive",
                    n.type === "info" && "bg-info",
                  )} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-sm font-medium">{n.title}</span>
                      {!n.read && <Badge variant="secondary" className="h-4 px-1.5 text-[9px]">NEW</Badge>}
                    </div>
                    <div className="truncate text-xs text-muted-foreground">{n.message}</div>
                    <div className="mt-0.5 text-[10px] text-muted-foreground">{formatRelative(n.createdAt)}</div>
                  </div>
                </button>
              ))}
            </div>
          </PopoverContent>
        </Popover>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="ml-1 flex items-center gap-2 rounded-full p-0.5 outline-none ring-offset-background focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
              <img src={user?.avatar} alt={user?.name} className="h-9 w-9 rounded-full object-cover" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>
              <div className="font-medium">{user?.name}</div>
              <div className="text-xs font-normal text-muted-foreground">{user?.email}</div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link to="/settings"><UserIcon className="mr-2 h-4 w-4" /> Profile & Settings</Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={logout} className="text-destructive focus:text-destructive">
              <LogOut className="mr-2 h-4 w-4" /> Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
