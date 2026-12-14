"use client";

import { useEffect, useState } from "react";
import { Eye } from "lucide-react";

import { DashboardPagination } from "@/components/dashboard/dashboard-pagination";
import { OrderDetailView } from "@/components/dashboard/order-detail-view";
import { scrollDashboardToTop } from "@/components/dashboard/scroll";
import {
  isVendorOrder,
  type DashboardOrder,
} from "@/components/dashboard/types";
import { DashboardListSkeleton } from "@/components/ui/skeletons";
import { adminApi, vendorApi } from "@/lib/api/admin";
import type { PageResponse } from "@/lib/api/types";
import { formatCLP } from "@/lib/format";
import {
  ORDER_STATUS_LABELS,
  PAYMENT_STATUS_LABELS,
} from "@/lib/orders/status";
import { useToastStore } from "@/lib/stores/toast-store";
import { cn } from "@/lib/utils";

const PAGE_SIZE = 20;

export function DashboardOrders({
  role,
  refreshKey,
  onLoadingChange,
}: {
  role: "ADMIN" | "VENDEDOR";
  refreshKey: number;
  onLoadingChange: (loading: boolean) => void;
}) {
  const toast = useToastStore((state) => state.push);
  const [page, setPage] = useState(0);
  const [data, setData] = useState<PageResponse<DashboardOrder> | null>(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<DashboardOrder | null>(
    null,
  );
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    onLoadingChange(true);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoading(true);

    const request =
      role === "ADMIN"
        ? adminApi.orders(page, PAGE_SIZE)
        : vendorApi.orders(page, PAGE_SIZE);

    void request
      .then((result) => {
        if (!active) return;
        if (result.content.length === 0 && page > 0) {
          setPage((current) => Math.max(0, current - 1));
          return;
        }
        setData(result);
        setFailed(false);
      })
      .catch(() => {
        if (!active) return;
        setFailed(true);
        toast({
          title: "No se pudieron cargar los pedidos",
          message: "No pudimos cargar la lista de pedidos.",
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
  }, [onLoadingChange, page, refreshKey, reloadKey, role, toast]);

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

  function backToList() {
    setSelectedOrder(null);
    setReloadKey((value) => value + 1);
    scrollDashboardToTop();
  }

  if (selectedOrder) {
    if (role === "ADMIN" && !isVendorOrder(selectedOrder)) {
      return (
        <OrderDetailView
          role="ADMIN"
          order={selectedOrder}
          backLabel="Volver a Pedidos"
          onBack={backToList}
        />
      );
    }

    if (role === "VENDEDOR" && isVendorOrder(selectedOrder)) {
      return (
        <OrderDetailView
          role="VENDEDOR"
          order={selectedOrder}
          backLabel="Volver a Pedidos"
          onBack={backToList}
        />
      );
    }

    return null;
  }

  if (loading && !data) {
    return <DashboardListSkeleton />;
  }

  if (failed && !data) {
    return (
      <div className="border-2 border-border bg-secondary-background p-6 text-sm text-muted-foreground shadow-[4px_4px_0_#111]">
        No pudimos cargar los pedidos. Usa el botón Actualizar para
        reintentar.
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="grid gap-4">
      <OrdersTable
        orders={data.content}
        total={data.totalElements}
        role={role}
        onView={(order) => void openOrder(order)}
      />
      <DashboardPagination
        page={data.page}
        totalPages={data.totalPages}
        totalElements={data.totalElements}
        onPageChange={setPage}
      />
    </div>
  );
}

function OrdersTable({
  orders,
  total,
  role,
  onView,
}: {
  orders: DashboardOrder[];
  total: number;
  role: "ADMIN" | "VENDEDOR";
  onView: (order: DashboardOrder) => void;
}) {
  const vendor = role === "VENDEDOR";

  return (
    <div className="border-2 border-border bg-secondary-background p-4 shadow-[4px_4px_0_#111]">
      <div>
        <p className="font-heading text-lg">Pedidos</p>
        <p className="text-sm text-muted-foreground">
          {total} pedidos registrados
        </p>
      </div>
      <div className="scrollbar mt-4 overflow-x-auto">
        <table
          className={cn(
            "w-full border-2 border-border text-sm",
            vendor ? "min-w-[640px]" : "min-w-[820px]",
          )}
        >
          <thead className="bg-background">
            <tr className="border-b-2 border-border text-left">
              <th className="p-2">Pedido</th>
              {!vendor ? <th className="p-2">Cliente</th> : null}
              <th className="p-2">Artículos</th>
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
              const units = vendorOrder
                ? order.vendorUnits
                : vendor
                  ? null
                  : order.items.reduce(
                      (sum, item) => sum + item.quantity,
                      0,
                    );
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
            {orders.length === 0 ? (
              <tr>
                <td
                  colSpan={vendor ? 7 : 8}
                  className="p-4 text-center text-muted-foreground"
                >
                  No hay pedidos en esta página.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
