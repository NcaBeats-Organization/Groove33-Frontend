"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  KeyRound,
  LayoutDashboard,
  LogOut,
  Newspaper,
  Package,
  RefreshCw,
  ShoppingCart,
  Store,
  Users,
} from "lucide-react";

import { UserAvatar } from "@/components/auth/user-avatar";
import { CredentialsDialog } from "@/components/dashboard/credentials-dialog";
import { DashboardBlogs } from "@/components/dashboard/dashboard-blogs";
import { DashboardMessage } from "@/components/dashboard/dashboard-message";
import { DashboardOrders } from "@/components/dashboard/dashboard-orders";
import { DashboardOverview } from "@/components/dashboard/dashboard-overview";
import { DashboardProducts } from "@/components/dashboard/dashboard-products";
import { DashboardUsers } from "@/components/dashboard/dashboard-users";
import { scrollDashboardToTop } from "@/components/dashboard/scroll";
import type { DashboardPage } from "@/components/dashboard/types";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DashboardSkeleton } from "@/components/ui/skeletons";
import { useDelayedLoading } from "@/lib/hooks/use-delayed-loading";
import { useSessionStore } from "@/lib/stores/session-store";
import { cn } from "@/lib/utils";

const pageTitles: Record<DashboardPage, string> = {
  overview: "Resumen",
  orders: "Pedidos",
  products: "Productos",
  users: "Usuarios",
  blogs: "Blogs",
};

export function DashboardScreen({ role }: { role: "VENDEDOR" | "ADMIN" }) {
  const router = useRouter();
  const user = useSessionStore((state) => state.user);
  const status = useSessionStore((state) => state.status);
  const signOut = useSessionStore((state) => state.signOut);
  const [page, setPage] = useState<DashboardPage>("overview");
  const [days, setDays] = useState("28");
  const [refreshKey, setRefreshKey] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const [credentialsOpen, setCredentialsOpen] = useState(false);
  const showAuthSkeleton = useDelayedLoading(status === "loading");

  useEffect(() => {
    scrollDashboardToTop();
  }, [page]);

  const nav = useMemo(() => {
    const base = [
      { id: "overview" as DashboardPage, label: "Resumen", icon: LayoutDashboard },
      { id: "orders" as DashboardPage, label: "Pedidos", icon: ShoppingCart },
      { id: "products" as DashboardPage, label: "Productos", icon: Package },
    ];
    if (role === "ADMIN") {
      base.push(
        { id: "users" as DashboardPage, label: "Usuarios", icon: Users },
        { id: "blogs" as DashboardPage, label: "Blogs", icon: Newspaper },
      );
    }
    return base;
  }, [role]);

  function selectPage(next: DashboardPage) {
    setPage(next);
  }

  async function handleSignOut() {
    try {
      await signOut();
    } catch {
      // La sesión local ya se limpia en signOut; igual volvemos a la tienda.
    }
    router.replace("/");
  }

  if (status === "loading") {
    return showAuthSkeleton ? <DashboardSkeleton /> : null;
  }

  if (!user) {
    return (
      <DashboardMessage
        title="Inicia sesión para entrar al panel."
        action={
          <Link
            href={`/ingresar?next=/${role === "ADMIN" ? "admin" : "vendedor"}`}
            className="border-2 border-border bg-main px-5 py-3 text-sm font-bold shadow-[4px_4px_0_#111]"
          >
            Ingresar
          </Link>
        }
      />
    );
  }

  if (user.role !== role) {
    return (
      <DashboardMessage
        title="No tienes permisos para este panel."
        action={
          <Link
            href={
              user.role === "ADMIN"
                ? "/admin"
                : user.role === "VENDEDOR"
                  ? "/vendedor"
                  : "/"
            }
            className="border-2 border-border bg-main px-5 py-3 text-sm font-bold shadow-[4px_4px_0_#111]"
          >
            Volver
          </Link>
        }
      />
    );
  }

  const activePanel =
    page === "overview" ? (
      <DashboardOverview
        role={role}
        days={days}
        refreshKey={refreshKey}
        onViewAll={() => selectPage("orders")}
        onLoadingChange={setRefreshing}
      />
    ) : page === "orders" ? (
      <DashboardOrders
        role={role}
        refreshKey={refreshKey}
        onLoadingChange={setRefreshing}
      />
    ) : page === "products" ? (
      <DashboardProducts
        role={role}
        refreshKey={refreshKey}
        onLoadingChange={setRefreshing}
      />
    ) : page === "users" && role === "ADMIN" ? (
      <DashboardUsers
        refreshKey={refreshKey}
        onLoadingChange={setRefreshing}
      />
    ) : page === "blogs" && role === "ADMIN" ? (
      <DashboardBlogs
        refreshKey={refreshKey}
        onLoadingChange={setRefreshing}
      />
    ) : null;

  return (
    <div className="flex h-svh overflow-hidden bg-background text-foreground">
      <aside className="hidden h-svh w-[260px] shrink-0 border-r-2 border-border bg-secondary-background lg:flex lg:flex-col">
        <div className="flex h-16 shrink-0 items-center gap-3 border-b-2 border-border px-5">
          <span className="grid size-8 place-items-center border-2 border-border bg-main">
            <Store className="size-4" />
          </span>
          <span className="font-heading text-xl">Groove33</span>
        </div>
        <nav className="scrollbar flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto p-3">
          {nav.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => selectPage(item.id)}
              className={cn(
                "flex items-center gap-2 border-2 border-transparent px-3 py-2.5 text-left text-sm font-semibold hover:border-border hover:bg-main",
                page === item.id && "border-border bg-main",
              )}
            >
              <item.icon className="size-4" />
              {item.label}
            </button>
          ))}
        </nav>
        <div className="shrink-0 border-t-2 border-border p-3">
          <div className="flex items-center gap-2 border-2 border-border bg-background p-2">
            <UserAvatar user={user} size={32} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold">
                {role === "ADMIN" ? "Administrador" : user.name}
              </p>
              <p className="truncate text-xs text-muted-foreground">
                {user.email}
              </p>
            </div>
          </div>
          {role === "ADMIN" ? (
            <button
              type="button"
              onClick={() => setCredentialsOpen(true)}
              className="mt-2 flex w-full items-center gap-2 px-2 py-2 text-sm font-semibold hover:text-main"
            >
              <KeyRound className="size-4" /> Mi perfil
            </button>
          ) : null}
          <button
            type="button"
            onClick={handleSignOut}
            className="mt-2 flex w-full items-center gap-2 px-2 py-2 text-sm font-semibold hover:text-main"
          >
            <LogOut className="size-4" /> Cerrar sesión
          </button>
        </div>
      </aside>

      <main className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <header className="z-10 flex h-16 shrink-0 items-center gap-3 border-b-2 border-border bg-secondary-background px-4 sm:px-6">
          <span className="grid size-9 place-items-center border-2 border-border bg-main lg:hidden">
            <Store className="size-4" />
          </span>
          <h1 className="truncate font-heading text-lg sm:text-xl">
            {role === "ADMIN" ? "Admin" : "Vendedor"} · {pageTitles[page]}
          </h1>
          <div className="ml-auto flex items-center gap-2">
            {page === "overview" ? (
              <Select
                items={[
                  { value: "7", label: "Últimos 7 días" },
                  { value: "28", label: "Últimos 28 días" },
                  { value: "90", label: "Últimos 90 días" },
                ]}
                value={days}
                onValueChange={(value) => setDays(value ?? "28")}
              >
                <SelectTrigger className="h-9 w-[170px] bg-background">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="7">Últimos 7 días</SelectItem>
                  <SelectItem value="28">Últimos 28 días</SelectItem>
                  <SelectItem value="90">Últimos 90 días</SelectItem>
                </SelectContent>
              </Select>
            ) : null}
            <button
              type="button"
              onClick={() => setRefreshKey((value) => value + 1)}
              className="grid size-9 place-items-center border-2 border-border bg-background hover:bg-main"
              aria-label="Actualizar"
            >
              <RefreshCw
                className={cn("size-4", refreshing && "animate-spin")}
              />
            </button>
          </div>
        </header>

        <div className="scrollbar flex shrink-0 gap-1 overflow-x-auto border-b-2 border-border p-2 lg:hidden">
          {nav.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => selectPage(item.id)}
              className={cn(
                "shrink-0 border-2 border-border px-3 py-2 text-sm font-semibold",
                page === item.id && "bg-main",
              )}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div
          id="dashboard-content"
          className="scrollbar flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto p-4 sm:p-6"
        >
          {activePanel}
        </div>
      </main>

      {role === "ADMIN" ? (
        <CredentialsDialog
          open={credentialsOpen}
          onOpenChange={setCredentialsOpen}
        />
      ) : null}
    </div>
  );
}
