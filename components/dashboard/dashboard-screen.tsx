"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Eye,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Newspaper,
  Package,
  Pencil,
  Plus,
  RefreshCw,
  ShoppingCart,
  Store,
  Trash2,
  Users,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { UserAvatar } from "@/components/auth/user-avatar";
import { BlogDetailView } from "@/components/dashboard/blog-detail-view";
import { BlogDialog } from "@/components/dashboard/blog-dialog";
import { OrderDetailView } from "@/components/dashboard/order-detail-view";
import { ProductDetailView } from "@/components/dashboard/product-detail-view";
import { ProductDialog } from "@/components/dashboard/product-dialog";
import { UserDetailView } from "@/components/dashboard/user-detail-view";
import { CredentialsDialog } from "@/components/dashboard/credentials-dialog";
import { UserDialog } from "@/components/dashboard/user-dialog";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { DashboardContentSkeleton, DashboardSkeleton } from "@/components/ui/skeletons";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { adminApi, vendorApi } from "@/lib/api/admin";
import { catalogApi } from "@/lib/api/catalog";
import type {
  AdminUser,
  Blog,
  BlogSummary,
  Category,
  Dashboard,
  Order,
  ProductDetail,
  ProductSummary,
  VendorDashboard,
  VendorOrder,
} from "@/lib/api/types";
import { formatCLP, formatNumber } from "@/lib/format";
import { useSessionStore } from "@/lib/stores/session-store";
import { useDelayedLoading } from "@/lib/hooks/use-delayed-loading";
import { useToastStore } from "@/lib/stores/toast-store";
import { ORDER_STATUS_LABELS, PAYMENT_STATUS_LABELS } from "@/lib/orders/status";
import { cn } from "@/lib/utils";

type Page = "overview" | "orders" | "products" | "users" | "blogs";

type DashboardOrder = Order | VendorOrder;

type DetailView =
  | { kind: "product"; product: ProductDetail }
  | { kind: "user"; user: AdminUser }
  | { kind: "blog"; blog: Blog }
  | { kind: "order"; order: DashboardOrder; from: Page };

function isVendorOrder(order: DashboardOrder): order is VendorOrder {
  return "vendorSubtotal" in order;
}

type PendingDelete =
  | { kind: "product"; product: ProductSummary }
  | { kind: "user"; user: AdminUser }
  | { kind: "blog"; blog: BlogSummary };

function deleteDialogContent(pending: PendingDelete) {
  if (pending.kind === "product") {
    return {
      title: "Eliminar producto",
      description: `“${pending.product.title}” se eliminará del catálogo. Los pedidos históricos se conservan.`,
      confirmLabel: "Eliminar",
      errorTitle: "No se pudo eliminar",
      errorMessage: "No pudimos eliminar el producto.",
    };
  }
  if (pending.kind === "user") {
    return {
      title: "Desactivar usuario",
      description: `“${pending.user.email}” no podrá iniciar sesión.`,
      confirmLabel: "Desactivar",
      errorTitle: "No se pudo desactivar",
      errorMessage: "No pudimos desactivar el usuario.",
    };
  }
  return {
    title: "Eliminar blog",
    description: `“${pending.blog.title}” se eliminará del blog. Esta acción no se puede deshacer.`,
    confirmLabel: "Eliminar",
    errorTitle: "No se pudo eliminar",
    errorMessage: "No pudimos eliminar el blog.",
  };
}

const pageTitles: Record<Page, string> = {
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
  const toast = useToastStore((state) => state.push);
  const [page, setPage] = useState<Page>("overview");
  const [detailView, setDetailView] = useState<DetailView | null>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [days, setDays] = useState("28");
  const [dashboard, setDashboard] = useState<Dashboard | VendorDashboard | null>(null);
  const [orders, setOrders] = useState<DashboardOrder[]>([]);
  const [products, setProducts] = useState<ProductSummary[]>([]);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [blogs, setBlogs] = useState<BlogSummary[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);
  const [productDialog, setProductDialog] = useState<{ open: boolean; product: ProductDetail | null }>({ open: false, product: null });
  const [userDialog, setUserDialog] = useState<{ open: boolean; user: AdminUser | null }>({ open: false, user: null });
  const [credentialsOpen, setCredentialsOpen] = useState(false);
  const [blogDialog, setBlogDialog] = useState<{ open: boolean; blog: BlogSummary | null }>({ open: false, blog: null });
  const [pendingDelete, setPendingDelete] = useState<PendingDelete | null>(null);
  const [deleting, setDeleting] = useState(false);
  const showAuthSkeleton = useDelayedLoading(status === "loading");
  const showDataSkeleton = useDelayedLoading(loading && !!user && user.role === role);

  const refresh = () => setRefreshKey((value) => value + 1);

  async function openOrder(order: DashboardOrder) {
    if (role === "VENDEDOR" && !isVendorOrder(order)) {
      try {
        const detail = await vendorApi.order(order.orderNumber);
        setDetailView({ kind: "order", order: detail, from: page });
      } catch {
        toast({
          title: "No se pudo abrir el pedido",
          message: "No pudimos cargar el detalle de este pedido.",
          variant: "destructive",
        });
      }
      return;
    }

    setDetailView({ kind: "order", order, from: page });
    try {
      const detail = role === "ADMIN"
        ? await adminApi.order(order.orderNumber)
        : await vendorApi.order(order.orderNumber);
      setDetailView((current) =>
        current?.kind === "order" && current.order.orderNumber === order.orderNumber
          ? { ...current, order: detail }
          : current,
      );
    } catch {
      // Keep the order from the list if the detail request fails.
    }
  }

  async function confirmDelete() {
    const pending = pendingDelete;
    if (!pending) return;

    setDeleting(true);
    try {
      if (pending.kind === "product") {
        if (role === "ADMIN") await adminApi.deleteProduct(pending.product.id);
        else await vendorApi.deleteProduct(pending.product.id);
        toast({
          title: "Producto eliminado",
          message: `${pending.product.title} se eliminó del catálogo.`,
        });
      } else if (pending.kind === "user") {
        await adminApi.deleteUser(pending.user.id);
        toast({
          title: "Usuario desactivado",
          message: `${pending.user.email} fue desactivado.`,
        });
      } else {
        await adminApi.deleteBlog(pending.blog.id);
        toast({
          title: "Blog eliminado",
          message: `${pending.blog.title} se eliminó.`,
        });
      }
      setPendingDelete(null);
      refresh();
    } catch {
      const copy = deleteDialogContent(pending);
      toast({
        title: copy.errorTitle,
        message: copy.errorMessage,
        variant: "destructive",
      });
    } finally {
      setDeleting(false);
    }
  }

  useEffect(() => {
    contentRef.current?.scrollTo({ top: 0 });
  }, [page, detailView]);

  useEffect(() => {
    if (status !== "authenticated" || !user) return;
    if (user.role !== role) return;
    let active = true;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoading(true);
    const tasks: Promise<unknown>[] = [catalogApi.categories()];
    if (role === "ADMIN") {
      tasks.push(
        adminApi.dashboard(Number(days)),
        adminApi.orders(0, 50),
        adminApi.products(0, 100),
        adminApi.users("", 0, 50),
        adminApi.blogs("", 0, 50),
      );
    } else {
      tasks.push(
        vendorApi.dashboard(Number(days)),
        vendorApi.orders(0, 50),
        vendorApi.products("", 0, 50),
      );
    }
    void Promise.all(tasks)
      .then((result) => {
        if (!active) return;
        setCategories(result[0] as Category[]);
        setDashboard(result[1] as Dashboard | VendorDashboard);
        setOrders((result[2] as { content: DashboardOrder[] }).content);
        setProducts((result[3] as { content: ProductSummary[] }).content);
        if (role === "ADMIN") {
          setUsers((result[4] as { content: AdminUser[] }).content);
          setBlogs((result[5] as { content: BlogSummary[] }).content);
        }
      })
      .catch(() =>
        toast({
          title: "No se pudo cargar el dashboard",
          message: "No pudimos cargar el dashboard.",
          variant: "destructive",
        }),
      )
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [role, status, user, days, refreshKey, toast]);

  const nav = useMemo(() => {
    const base = [
      { id: "overview" as Page, label: "Resumen", icon: LayoutDashboard },
      { id: "orders" as Page, label: "Pedidos", icon: ShoppingCart },
      { id: "products" as Page, label: "Productos", icon: Package },
    ];
    if (role === "ADMIN") {
      base.push(
        { id: "users" as Page, label: "Usuarios", icon: Users },
        { id: "blogs" as Page, label: "Blogs", icon: Newspaper },
      );
    }
    return base;
  }, [role]);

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
        action={<Link href={`/ingresar?next=/${role === "ADMIN" ? "admin" : "vendedor"}`} className="border-2 border-border bg-main px-5 py-3 text-sm font-bold shadow-[4px_4px_0_#111]">Ingresar</Link>}
      />
    );
  }

  if (user.role !== role) {
    return (
      <DashboardMessage
        title="No tienes permisos para este panel."
        action={<Link href={user.role === "ADMIN" ? "/admin" : user.role === "VENDEDOR" ? "/vendedor" : "/"} className="border-2 border-border bg-main px-5 py-3 text-sm font-bold shadow-[4px_4px_0_#111]">Volver</Link>}
      />
    );
  }

  const pageTitle = detailView
    ? detailView.kind === "product"
      ? "Producto"
      : detailView.kind === "user"
        ? "Usuario"
        : detailView.kind === "blog"
          ? "Blog"
          : "Pedido"
    : pageTitles[page];
  const pendingDeleteCopy = pendingDelete
    ? deleteDialogContent(pendingDelete)
    : null;
  const adminOrders = orders.filter((order): order is Order => !isVendorOrder(order));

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
              onClick={() => {
                setDetailView(null);
                setPage(item.id);
              }}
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
              <p className="truncate text-xs text-muted-foreground">{user.email}</p>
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
          <button type="button" onClick={handleSignOut} className="mt-2 flex w-full items-center gap-2 px-2 py-2 text-sm font-semibold hover:text-main">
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
            {role === "ADMIN" ? "Admin" : "Vendedor"} · {pageTitle}
          </h1>
          <div className="ml-auto flex items-center gap-2">
            {detailView ? null : (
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
            )}
            <button type="button" onClick={refresh} className="grid size-9 place-items-center border-2 border-border bg-background hover:bg-main" aria-label="Actualizar">
              <RefreshCw className={cn("size-4", loading && "animate-spin")} />
            </button>
          </div>
        </header>

        <div className="scrollbar flex shrink-0 gap-1 overflow-x-auto border-b-2 border-border p-2 lg:hidden">
          {nav.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setDetailView(null);
                setPage(item.id);
              }}
              className={cn("shrink-0 border-2 border-border px-3 py-2 text-sm font-semibold", page === item.id && "bg-main")}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div ref={contentRef} className="scrollbar flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto p-4 sm:p-6">
          {loading && !dashboard ? (
            showDataSkeleton ? <DashboardContentSkeleton /> : null
          ) : null}

          {detailView?.kind === "product" ? (
            <ProductDetailView
              product={detailView.product}
              orders={adminOrders}
              onBack={() => setDetailView(null)}
            />
          ) : null}

          {detailView?.kind === "user" ? (
            <UserDetailView
              user={detailView.user}
              orders={adminOrders}
              products={products}
              onBack={() => setDetailView(null)}
            />
          ) : null}

          {detailView?.kind === "blog" ? (
            <BlogDetailView
              blog={detailView.blog}
              onBack={() => setDetailView(null)}
            />
          ) : null}

          {detailView?.kind === "order" ? (
            role === "VENDEDOR" && isVendorOrder(detailView.order) ? (
              <OrderDetailView
                role="VENDEDOR"
                order={detailView.order}
                backLabel={detailView.from === "overview" ? "Volver al Resumen" : "Volver a Pedidos"}
                onBack={() => setDetailView(null)}
              />
            ) : role === "ADMIN" && !isVendorOrder(detailView.order) ? (
              <OrderDetailView
                role="ADMIN"
                order={detailView.order}
                backLabel={detailView.from === "overview" ? "Volver al Resumen" : "Volver a Pedidos"}
                onBack={() => setDetailView(null)}
              />
            ) : null
          ) : null}

          {!detailView && page === "overview" && dashboard ? (
            <>
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <Metric label="Ingresos" value={formatCLP(dashboard.revenue)} />
                <Metric label="Pedidos pagados" value={formatNumber(dashboard.orders)} />
                <Metric label="Valor promedio por pedido" value={formatCLP(dashboard.averageOrder)} />
                <Metric
                  label={role === "ADMIN" ? "Clientes" : "Productos con stock crítico"}
                  value={formatNumber(role === "ADMIN" ? dashboard.customers : dashboard.lowStock)}
                  alert={role === "VENDEDOR" && dashboard.lowStock > 0}
                  hint={role === "VENDEDOR" ? `Stock ≤ ${dashboard.criticalStockThreshold}` : undefined}
                />
              </div>

              <div className="grid gap-4 xl:grid-cols-3">
                <div className="border-2 border-border bg-secondary-background p-4 shadow-[4px_4px_0_#111] xl:col-span-2">
                  <div className="flex items-end justify-between gap-2">
                    <div>
                      <p className="font-heading text-lg">Tendencia de ingresos</p>
                      <p className="text-sm text-muted-foreground">Últimos {days} días</p>
                    </div>
                  </div>
                  <div className="mt-4 h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={dashboard.revenueSeries}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#d9d2c0" />
                        <XAxis dataKey="date" tick={{ fontSize: 10 }} tickFormatter={(value) => String(value).slice(5)} />
                        <YAxis hide />
                        <Tooltip formatter={(value) => formatCLP(Number(value))} labelFormatter={(value) => String(value)} />
                        <Area type="monotone" dataKey="revenue" stroke="#111111" strokeWidth={2} fill="#FF4A1C" fillOpacity={0.85} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="border-2 border-border bg-secondary-background p-4 shadow-[4px_4px_0_#111]">
                  <p className="font-heading text-lg">Top productos</p>
                  <div className="mt-3 grid gap-2">
                    {dashboard.topProducts.map((product) => (
                      <div key={product.productId} className="flex items-center justify-between gap-3 border-b border-border pb-2 text-sm last:border-b-0">
                        <div className="min-w-0">
                          <p className="truncate font-bold">{product.title}</p>
                          <p className="truncate text-xs text-muted-foreground">{product.artist} · {product.quantity} uds.</p>
                        </div>
                        <span className="shrink-0 font-semibold">{formatCLP(product.revenue)}</span>
                      </div>
                    ))}
                    {dashboard.topProducts.length === 0 ? <p className="text-sm text-muted-foreground">Sin ventas aún.</p> : null}
                  </div>
                </div>
              </div>

              <RecentOrders
                orders={dashboard.recentOrders}
                role={role}
                onView={(order) => void openOrder(order)}
                onViewAll={() => {
                  setDetailView(null);
                  setPage("orders");
                }}
              />
            </>
          ) : null}

          {!detailView && page === "orders" ? (
            <OrdersTable
              orders={orders}
              role={role}
              onView={(order) => void openOrder(order)}
            />
          ) : null}

          {!detailView && page === "products" ? (
            <ProductsTable
              products={products}
              role={role}
              criticalStockThreshold={dashboard?.criticalStockThreshold ?? 5}
              onNew={() => setProductDialog({ open: true, product: null })}
              onView={async (product) => {
                try {
                  const detail = await catalogApi.product(product.slug);
                  setDetailView({ kind: "product", product: detail });
                } catch {
                  toast({
                    title: "No se pudo abrir el producto",
                    message: "No pudimos cargar el detalle del producto.",
                    variant: "destructive",
                  });
                }
              }}
              onEdit={async (product) => {
                try {
                  const detail = await catalogApi.product(product.slug);
                  setProductDialog({ open: true, product: detail });
                } catch {
                  toast({
                    title: "No se pudo cargar el producto",
                    message: "No pudimos cargar el producto.",
                    variant: "destructive",
                  });
                }
              }}
              onDelete={(product) => setPendingDelete({ kind: "product", product })}
            />
          ) : null}

          {!detailView && page === "users" && role === "ADMIN" ? (
            <UsersTable
              users={users}
              onNew={() => setUserDialog({ open: true, user: null })}
              onView={(item) => setDetailView({ kind: "user", user: item })}
              onEdit={(item) => setUserDialog({ open: true, user: item })}
              onDelete={(item) => setPendingDelete({ kind: "user", user: item })}
            />
          ) : null}

          {!detailView && page === "blogs" && role === "ADMIN" ? (
            <BlogsTable
              blogs={blogs}
              onNew={() => setBlogDialog({ open: true, blog: null })}
              onView={async (blog) => {
                try {
                  const detail = await adminApi.blog(blog.id);
                  setDetailView({ kind: "blog", blog: detail });
                } catch {
                  toast({
                    title: "No se pudo abrir el blog",
                    message: "No pudimos cargar el detalle del blog.",
                    variant: "destructive",
                  });
                }
              }}
              onEdit={(blog) => setBlogDialog({ open: true, blog })}
              onDelete={(blog) => setPendingDelete({ kind: "blog", blog })}
            />
          ) : null}
        </div>
      </main>

      <ProductDialog
        role={role}
        open={productDialog.open}
        product={productDialog.product}
        categories={categories}
        sellers={users.filter((item) => item.role === "VENDEDOR")}
        onOpenChange={(open) => setProductDialog({ open, product: open ? productDialog.product : null })}
        onSaved={() => {
          toast({
            title: "Producto guardado",
            message: "Los cambios se guardaron correctamente.",
          });
          refresh();
        }}
      />
      {role === "ADMIN" ? (
        <>
          <UserDialog
            open={userDialog.open}
            user={userDialog.user}
            onOpenChange={(open) => setUserDialog({ open, user: open ? userDialog.user : null })}
            onSaved={() => {
              toast({
                title: "Usuario guardado",
                message: "Los datos del usuario se guardaron.",
              });
              refresh();
            }}
          />
          <CredentialsDialog open={credentialsOpen} onOpenChange={setCredentialsOpen} />
          <BlogDialog
            open={blogDialog.open}
            blog={blogDialog.blog}
            onOpenChange={(open) => setBlogDialog({ open, blog: open ? blogDialog.blog : null })}
            onSaved={() => {
              toast({
                title: "Blog guardado",
                message: "Los cambios del blog se guardaron.",
              });
              refresh();
            }}
          />
        </>
      ) : null}

      {pendingDelete && pendingDeleteCopy ? (
        <ConfirmDialog
          open
          onOpenChange={(open) => {
            if (!open) setPendingDelete(null);
          }}
          title={pendingDeleteCopy.title}
          description={pendingDeleteCopy.description}
          confirmLabel={pendingDeleteCopy.confirmLabel}
          loading={deleting}
          onConfirm={() => void confirmDelete()}
        />
      ) : null}
    </div>
  );
}

function Metric({
  label,
  value,
  alert = false,
  hint,
}: {
  label: string;
  value: string;
  alert?: boolean;
  hint?: string;
}) {
  return (
    <div className={cn("border-2 border-border bg-secondary-background p-4 shadow-[4px_4px_0_#111]", alert && "bg-main")}>
      <p className="text-sm">{label}</p>
      <p className="mt-2 font-heading text-3xl tabular-nums">{value}</p>
      {hint ? (
        <p className={cn("mt-1 text-xs", alert ? "text-foreground/70" : "text-muted-foreground")}>
          {hint}
        </p>
      ) : null}
    </div>
  );
}

function RecentOrders({
  orders,
  role,
  onView,
  onViewAll,
}: {
  orders: DashboardOrder[];
  role: "ADMIN" | "VENDEDOR";
  onView: (order: DashboardOrder) => void;
  onViewAll: () => void;
}) {
  const vendor = role === "VENDEDOR";

  return (
    <div className="border-2 border-border bg-secondary-background p-4 shadow-[4px_4px_0_#111]">
      <div className="flex items-center justify-between gap-2">
        <p className="font-heading text-lg">Pedidos recientes</p>
        <button
          type="button"
          onClick={onViewAll}
          className="text-sm font-semibold underline hover: cursor-pointer"
        >
          Ver todos
        </button>
      </div>
      <div className="scrollbar mt-4 overflow-x-auto">
        <table className={cn("w-full border-2 border-border text-sm", vendor ? "min-w-[560px]" : "min-w-[680px]")}>
          <thead className="bg-background">
            <tr className="border-b-2 border-border text-left">
              <th className="p-2">Pedido</th>
              {!vendor ? <th className="p-2">Cliente</th> : null}
              <th className="p-2">Fecha</th>
              <th className="p-2">Estado</th>
              <th className="p-2">Pago</th>
              <th className="p-2 text-right">{vendor ? "Subtotal" : "Total"}</th>
              <th className="p-2 text-right">Ver</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => {
              const vendorOrder = isVendorOrder(order);
              return (
                <tr
                  key={order.orderNumber}
                  onClick={() => onView(order)}
                  className="cursor-pointer border-b border-border last:border-b-0 hover:bg-main/20"
                >
                  <td className="p-2 font-bold">#{order.orderNumber}</td>
                  {!vendor ? (
                    <td className="p-2">
                      {vendorOrder ? "—" : order.shippingRecipient}
                    </td>
                  ) : null}
                  <td className="p-2 text-muted-foreground">
                    {new Intl.DateTimeFormat("es-CL").format(new Date(order.createdAt))}
                  </td>
                  <td className="p-2">{ORDER_STATUS_LABELS[order.status] ?? order.status}</td>
                  <td className="p-2">{PAYMENT_STATUS_LABELS[order.paymentStatus]}</td>
                  <td className="p-2 text-right font-semibold">
                    {vendor && !vendorOrder
                      ? "—"
                      : formatCLP(vendorOrder ? order.vendorSubtotal : order.total)}
                  </td>
                  <td className="p-2 text-right">
                    <button
                      type="button"
                      onClick={(event) => {
                        event.stopPropagation();
                        onView(order);
                      }}
                      className="grid size-8 place-items-center border-2 border-border bg-background hover:bg-main"
                      aria-label={`Ver pedido ${order.orderNumber}`}
                    >
                      <Eye className="size-3.5" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function OrdersTable({
  orders,
  role,
  onView,
}: {
  orders: DashboardOrder[];
  role: "ADMIN" | "VENDEDOR";
  onView: (order: DashboardOrder) => void;
}) {
  const vendor = role === "VENDEDOR";

  return (
    <div className="border-2 border-border bg-secondary-background p-4 shadow-[4px_4px_0_#111]">
      <p className="font-heading text-lg">Pedidos</p>
      <div className="scrollbar mt-4 overflow-x-auto">
        <table className={cn("w-full border-2 border-border text-sm", vendor ? "min-w-[640px]" : "min-w-[820px]")}>
          <thead className="bg-background">
            <tr className="border-b-2 border-border text-left">
              <th className="p-2">Pedido</th>
              {!vendor ? <th className="p-2">Cliente</th> : null}
              <th className="p-2">Artículos</th>
              <th className="p-2">Fecha</th>
              <th className="p-2">Estado</th>
              <th className="p-2">Pago</th>
              <th className="p-2 text-right">{vendor ? "Subtotal" : "Total"}</th>
              <th className="p-2 text-right">Ver</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => {
              const vendorOrder = isVendorOrder(order);
              const units = vendorOrder
                ? order.vendorUnits
                : vendor
                  ? null
                  : order.items.reduce((sum, item) => sum + item.quantity, 0);
              return (
                <tr
                  key={order.orderNumber}
                  onClick={() => onView(order)}
                  className="cursor-pointer border-b border-border last:border-b-0 hover:bg-main/20"
                >
                  <td className="p-2 font-bold">#{order.orderNumber}</td>
                  {!vendor ? (
                    <td className="p-2">
                      {vendorOrder ? "—" : order.shippingRecipient}
                    </td>
                  ) : null}
                  <td className="p-2">{units ?? "—"}</td>
                  <td className="p-2 text-muted-foreground">
                    {new Intl.DateTimeFormat("es-CL").format(new Date(order.createdAt))}
                  </td>
                  <td className="p-2">{ORDER_STATUS_LABELS[order.status] ?? order.status}</td>
                  <td className="p-2">{PAYMENT_STATUS_LABELS[order.paymentStatus]}</td>
                  <td className="p-2 text-right font-semibold">
                    {vendor && !vendorOrder
                      ? "—"
                      : formatCLP(vendorOrder ? order.vendorSubtotal : order.total)}
                  </td>
                  <td className="p-2 text-right">
                    <button
                      type="button"
                      onClick={(event) => {
                        event.stopPropagation();
                        onView(order);
                      }}
                      className="grid size-8 place-items-center border-2 border-border bg-background hover:bg-main"
                      aria-label={`Ver pedido ${order.orderNumber}`}
                    >
                      <Eye className="size-3.5" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ProductsTable({
  products,
  role,
  criticalStockThreshold,
  onNew,
  onView,
  onEdit,
  onDelete,
}: {
  products: ProductSummary[];
  role: "VENDEDOR" | "ADMIN";
  criticalStockThreshold: number;
  onNew: () => void;
  onView: (product: ProductSummary) => void;
  onEdit: (product: ProductSummary) => void;
  onDelete: (product: ProductSummary) => void;
}) {
  return (
    <div className="border-2 border-border bg-secondary-background p-4 shadow-[4px_4px_0_#111]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-heading text-lg">Productos</p>
          <p className="text-sm text-muted-foreground">{products.length} discos en el catálogo</p>
        </div>
        <Button type="button" variant="noShadow" onClick={onNew} className="h-auto border-2 border-border bg-main px-4 py-2.5 text-sm font-bold hover:cursor-pointer">
          <Plus className="size-4" /> Nuevo producto
        </Button>
      </div>
      <div className="scrollbar mt-4 overflow-x-auto">
        <table className="w-full min-w-[760px] border-2 border-border text-sm">
          <thead className="bg-background">
            <tr className="border-b-2 border-border text-left">
              <th className="p-2">Código</th>
              <th className="p-2">Producto</th>
              {role === "ADMIN" ? <th className="p-2">Vendedor</th> : null}
              <th className="p-2">Categoría</th>
              <th className="p-2">Precio</th>
              <th className="p-2">Stock</th>
              <th className="p-2 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr key={product.id} className="border-b border-border last:border-b-0">
                <td className="p-2 font-mono text-xs">{product.sku}</td>
                <td className="p-2">
                  <p className="font-bold">{product.title}</p>
                  <p className="text-xs text-muted-foreground">{product.artist}</p>
                </td>
                {role === "ADMIN" ? (
                  <td className="p-2">{product.sellerName ?? "Groove33"}</td>
                ) : null}
                <td className="p-2">{product.categoryName}</td>
                <td className="p-2">{formatCLP(product.finalPrice)}</td>
                <td className={cn("p-2 font-bold", product.stock <= criticalStockThreshold && "text-main")}>{product.stock}</td>
                <td className="p-2">
                  <div className="flex justify-end gap-2">
                    {role === "ADMIN" ? (
                      <button
                        type="button"
                        onClick={() => onView(product)}
                        className="grid size-8 place-items-center border-2 border-border bg-background hover:bg-main hover:cursor-pointer"
                        aria-label="Ver"
                      >
                        <Eye className="size-3.5" />
                      </button>
                    ) : null}
                    {role !== "ADMIN" || product.sellerId == null ? (
                      <button type="button" onClick={() => onEdit(product)} className="grid size-8 place-items-center border-2 border-border bg-background hover:bg-main hover:cursor-pointer" aria-label="Editar">
                        <Pencil className="size-3.5" />
                      </button>
                    ) : null}
                    <button type="button" onClick={() => onDelete(product)} className="grid size-8 place-items-center border-2 border-border bg-background hover:bg-main hover:cursor-pointer" aria-label="Eliminar">
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function UsersTable({
  users,
  onNew,
  onView,
  onEdit,
  onDelete,
}: {
  users: AdminUser[];
  onNew: () => void;
  onView: (user: AdminUser) => void;
  onEdit: (user: AdminUser) => void;
  onDelete: (user: AdminUser) => void;
}) {
  return (
    <div className="border-2 border-border bg-secondary-background p-4 shadow-[4px_4px_0_#111]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-heading text-lg">Usuarios</p>
        <Button type="button" variant="noShadow" onClick={onNew} className="h-auto border-2 border-border bg-main px-4 py-2.5 text-sm font-bold hover:cursor-pointer">
          <Plus className="size-4" /> Nuevo usuario
        </Button>
      </div>
      <div className="scrollbar mt-4 overflow-x-auto">
        <table className="w-full min-w-[700px] border-2 border-border text-sm">
          <thead className="bg-background">
            <tr className="border-b-2 border-border text-left">
              <th className="p-2">Usuario</th>
              <th className="p-2">RUN / RUT</th>
              <th className="p-2">Rol</th>
              <th className="p-2">Estado</th>
              <th className="p-2 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {users.map((item) => (
              <tr key={item.id} className="border-b border-border last:border-b-0">
                <td className="p-2">
                  <p className="font-bold">
                    {item.role === "ADMIN"
                      ? "Administrador"
                      : `${item.firstName ?? ""} ${item.lastName ?? ""}`.trim()}
                  </p>
                  <p className="text-xs text-muted-foreground">{item.email}</p>
                </td>
                <td className="p-2 font-mono text-xs">{item.run ?? "—"}</td>
                <td className="p-2">
                  {item.role === "ADMIN" ? "Admin" : item.role === "VENDEDOR" ? "Vendedor" : "Cliente"}
                </td>
                <td className="p-2">{item.active ? "Activo" : "Inactivo"}</td>
                <td className="p-2">
                  <div className="flex justify-end gap-2">
                    <button type="button" onClick={() => onView(item)} className="grid size-8 place-items-center border-2 border-border bg-background hover:bg-main hover:cursor-pointer" aria-label="Ver">
                      <Eye className="size-3.5" />
                    </button>
                    {item.role !== "ADMIN" ? (
                      <>
                        <button type="button" onClick={() => onEdit(item)} className="grid size-8 place-items-center border-2 border-border bg-background hover:bg-main hover:cursor-pointer" aria-label="Editar">
                          <Pencil className="size-3.5" />
                        </button>
                        <button type="button" onClick={() => onDelete(item)} className="grid size-8 place-items-center border-2 border-border bg-background hover:bg-main hover:cursor-pointer" aria-label="Desactivar">
                          <Trash2 className="size-3.5" />
                        </button>
                      </>
                    ) : null}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function BlogsTable({
  blogs,
  onNew,
  onView,
  onEdit,
  onDelete,
}: {
  blogs: BlogSummary[];
  onNew: () => void;
  onView: (blog: BlogSummary) => void;
  onEdit: (blog: BlogSummary) => void;
  onDelete: (blog: BlogSummary) => void;
}) {
  return (
    <div className="border-2 border-border bg-secondary-background p-4 shadow-[4px_4px_0_#111]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-heading text-lg">Blogs</p>
        <Button type="button" variant="noShadow" onClick={onNew} className="h-auto border-2 border-border bg-main px-4 py-2.5 text-sm font-bold hover:cursor-pointer">
          <Plus className="size-4" /> Nuevo blog
        </Button>
      </div>
      <div className="scrollbar mt-4 overflow-x-auto">
        <table className="w-full min-w-[700px] border-2 border-border text-sm">
          <thead className="bg-background">
            <tr className="border-b-2 border-border text-left">
              <th className="p-2">Portada</th>
              <th className="p-2">Título</th>
              <th className="p-2 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {blogs.map((blog) => (
              <tr key={blog.id} className="border-b border-border last:border-b-0">
                <td className="p-2">
                  <div className="relative aspect-[16/9] w-20 overflow-hidden border border-border bg-secondary-background">
                    {blog.imageUrl ? (
                      <Image
                        src={blog.imageUrl}
                        alt=""
                        fill
                        sizes="80px"
                        className="object-cover"
                      />
                    ) : (
                      <div
                        className="grid h-full w-full place-items-center text-[10px] font-bold"
                        style={{ backgroundColor: blog.coverColor, color: blog.coverTextColor }}
                      >
                        G33
                      </div>
                    )}
                  </div>
                </td>
                <td className="p-2 font-bold">{blog.title}</td>
                <td className="p-2">
                  <div className="flex justify-end gap-2">
                    <button type="button" onClick={() => onView(blog)} className="grid size-8 place-items-center border-2 border-border bg-background hover:bg-main hover:cursor-pointer" aria-label="Ver">
                      <Eye className="size-3.5" />
                    </button>
                    <button type="button" onClick={() => onEdit(blog)} className="grid size-8 place-items-center border-2 border-border bg-background hover:bg-main hover:cursor-pointer" aria-label="Editar">
                      <Pencil className="size-3.5" />
                    </button>
                    <button type="button" onClick={() => onDelete(blog)} className="grid size-8 place-items-center border-2 border-border bg-background hover:bg-main hover:cursor-pointer" aria-label="Eliminar">
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function DashboardMessage({ title, action }: { title: string; action: React.ReactNode }) {
  return (
    <div className="grid min-h-svh place-items-center bg-background px-6 text-center">
      <div>
        <p className="mono-label text-muted-foreground">Dashboard</p>
        <h1 className="mt-3 text-4xl font-extrabold tracking-[-0.05em]">{title}</h1>
        <div className="mt-6 flex justify-center">{action}</div>
      </div>
    </div>
  );
}
