"use client";

import { useEffect, useState } from "react";
import { Eye } from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { OrderDetailView } from "@/components/dashboard/order-detail-view";
import { scrollDashboardToTop } from "@/components/dashboard/scroll";
import {
  isVendorOrder,
  type DashboardOrder,
} from "@/components/dashboard/types";
import { DashboardContentSkeleton } from "@/components/ui/skeletons";
import { adminApi, vendorApi } from "@/lib/api/admin";
import type { Dashboard, VendorDashboard } from "@/lib/api/types";
import { formatCLP, formatNumber } from "@/lib/format";
import {
  ORDER_STATUS_LABELS,
  PAYMENT_STATUS_LABELS,
} from "@/lib/orders/status";
import { useToastStore } from "@/lib/stores/toast-store";
import { cn } from "@/lib/utils";

export function DashboardOverview({
  role,
  days,
  refreshKey,
  onViewAll,
  onLoadingChange,
}: {
  role: "ADMIN" | "VENDEDOR";
  days: string;
  refreshKey: number;
  onViewAll: () => void;
  onLoadingChange: (loading: boolean) => void;
}) {
  const toast = useToastStore((state) => state.push);
  const [dashboard, setDashboard] = useState<Dashboard | VendorDashboard | null>(
    null,
  );
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<DashboardOrder | null>(
    null,
  );

  useEffect(() => {
    let active = true;
    onLoadingChange(true);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoading(true);

    const request =
      role === "ADMIN"
        ? adminApi.dashboard(Number(days))
        : vendorApi.dashboard(Number(days));

    void request
      .then((data) => {
        if (!active) return;
        setDashboard(data);
        setFailed(false);
      })
      .catch(() => {
        if (!active) return;
        setFailed(true);
        toast({
          title: "No se pudo cargar el resumen",
          message: "No pudimos cargar el dashboard.",
          variant: "destructive",
        });
      })
      .finally(() => {
        if (!active) return;
        setLoading(false);
        onLoadingChange(false);
      });

    return () => {
      active = false;
    };
  }, [days, onLoadingChange, refreshKey, role, toast]);

  async function openOrder(order: DashboardOrder) {
    setSelectedOrder(order);
    scrollDashboardToTop();
    try {
      const detail =
        role === "ADMIN"
          ? await adminApi.order(order.orderNumber)
          : await vendorApi.order(order.orderNumber);
      setSelectedOrder(detail);
    } catch {
      toast({
        title: "No se pudo abrir el pedido",
        message: "No pudimos cargar el detalle de este pedido.",
        variant: "destructive",
      });
    }
  }

  if (selectedOrder) {
    const back = () => {
      setSelectedOrder(null);
      scrollDashboardToTop();
    };

    if (role === "ADMIN" && !isVendorOrder(selectedOrder)) {
      return (
        <OrderDetailView
          role="ADMIN"
          order={selectedOrder}
          backLabel="Volver al Resumen"
          onBack={back}
        />
      );
    }

    if (role === "VENDEDOR" && isVendorOrder(selectedOrder)) {
      return (
        <OrderDetailView
          role="VENDEDOR"
          order={selectedOrder}
          backLabel="Volver al Resumen"
          onBack={back}
        />
      );
    }

    return null;
  }

  if (loading && !dashboard) {
    return <DashboardContentSkeleton />;
  }

  if (failed && !dashboard) {
    return (
      <div className="border-2 border-border bg-secondary-background p-6 text-sm text-muted-foreground shadow-[4px_4px_0_#111]">
        No pudimos cargar el resumen. Usa el botón Actualizar para reintentar.
      </div>
    );
  }

  if (!dashboard) return null;

  return (
    <div className="grid gap-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Metric label="Ingresos" value={formatCLP(dashboard.revenue)} />
        <Metric
          label="Pedidos pagados"
          value={formatNumber(dashboard.orders)}
        />
        <Metric
          label="Valor promedio por pedido"
          value={formatCLP(dashboard.averageOrder)}
        />
        <Metric
          label={
            role === "ADMIN"
              ? "Clientes"
              : "Productos con stock crítico"
          }
          value={formatNumber(
            role === "ADMIN" ? dashboard.customers : dashboard.lowStock,
          )}
          alert={role === "VENDEDOR" && dashboard.lowStock > 0}
          hint={
            role === "VENDEDOR"
              ? `Stock ≤ ${dashboard.criticalStockThreshold}`
              : undefined
          }
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <div className="border-2 border-border bg-secondary-background p-4 shadow-[4px_4px_0_#111] xl:col-span-2">
          <div className="flex items-end justify-between gap-2">
            <div>
              <p className="font-heading text-lg">Tendencia de ingresos</p>
              <p className="text-sm text-muted-foreground">
                Últimos {days} días
              </p>
            </div>
          </div>
          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dashboard.revenueSeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="#d9d2c0" />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 10 }}
                  tickFormatter={(value) => String(value).slice(5)}
                />
                <YAxis hide />
                <Tooltip
                  formatter={(value) => formatCLP(Number(value))}
                  labelFormatter={(value) => String(value)}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#111111"
                  strokeWidth={2}
                  fill="#FF4A1C"
                  fillOpacity={0.85}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="border-2 border-border bg-secondary-background p-4 shadow-[4px_4px_0_#111]">
          <p className="font-heading text-lg">Top productos</p>
          <div className="mt-3 grid gap-2">
            {dashboard.topProducts.map((product) => (
              <div
                key={product.productId}
                className="flex items-center justify-between gap-3 border-b border-border pb-2 text-sm last:border-b-0"
              >
                <div className="min-w-0">
                  <p className="truncate font-bold">{product.title}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {product.artist} · {product.quantity} uds.
                  </p>
                </div>
                <span className="shrink-0 font-semibold">
                  {formatCLP(product.revenue)}
                </span>
              </div>
            ))}
            {dashboard.topProducts.length === 0 ? (
              <p className="text-sm text-muted-foreground">Sin ventas aún.</p>
            ) : null}
          </div>
        </div>
      </div>

      <RecentOrders
        orders={dashboard.recentOrders}
        role={role}
        onView={(order) => void openOrder(order)}
        onViewAll={onViewAll}
      />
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
    <div
      className={cn(
        "border-2 border-border bg-secondary-background p-4 shadow-[4px_4px_0_#111]",
        alert && "bg-main",
      )}
    >
      <p className="text-sm">{label}</p>
      <p className="mt-2 font-heading text-3xl tabular-nums">{value}</p>
      {hint ? (
        <p
          className={cn(
            "mt-1 text-xs",
            alert ? "text-foreground/70" : "text-muted-foreground",
          )}
        >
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
          className="text-sm font-semibold underline hover:cursor-pointer"
        >
          Ver todos
        </button>
      </div>
      <div className="scrollbar mt-4 overflow-x-auto">
        <table
          className={cn(
            "w-full border-2 border-border text-sm",
            vendor ? "min-w-[560px]" : "min-w-[680px]",
          )}
        >
          <thead className="bg-background">
            <tr className="border-b-2 border-border text-left">
              <th className="p-2">Pedido</th>
              {!vendor ? <th className="p-2">Cliente</th> : null}
              <th className="p-2">Fecha</th>
              <th className="p-2">Estado</th>
              <th className="p-2">Pago</th>
              <th className="p-2 text-right">
                {vendor ? "Subtotal" : "Total"}
              </th>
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
                    {new Intl.DateTimeFormat("es-CL").format(
                      new Date(order.createdAt),
                    )}
                  </td>
                  <td className="p-2">
                    {ORDER_STATUS_LABELS[order.status] ?? order.status}
                  </td>
                  <td className="p-2">
                    {PAYMENT_STATUS_LABELS[order.paymentStatus]}
                  </td>
                  <td className="p-2 text-right font-semibold">
                    {vendor && !vendorOrder
                      ? "—"
                      : formatCLP(
                          vendorOrder ? order.vendorSubtotal : order.total,
                        )}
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
