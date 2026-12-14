import {
  DetailField,
  DetailMetric,
  DetailPanel,
  DetailToolbar,
} from "@/components/dashboard/detail-ui";
import type { AdminOrder, AdminUser, ProductSummary } from "@/lib/api/types";
import { formatCLP, formatDate } from "@/lib/format";
import { ORDER_STATUS_LABELS } from "@/lib/orders/status";

const activeStatuses = new Set([
  "PENDING_PAYMENT",
  "PAID",
  "PREPARING",
  "SHIPPED",
  "IN_TRANSIT",
]);

export function UserDetailView({
  user,
  orders,
  products,
  onBack,
}: {
  user: AdminUser;
  orders: AdminOrder[];
  products: ProductSummary[];
  onBack: () => void;
}) {
  const isAdmin = user.role === "ADMIN";
  const isClient = user.role === "CLIENTE";
  const isVendor = user.role === "VENDEDOR";
  const userOrders = orders.filter((order) => order.userId === user.id);
  const paidOrders = userOrders.filter(
    (order) => order.paymentStatus === "SUCCEEDED",
  );
  const totalSpent = paidOrders.reduce(
    (total, order) => total + order.total,
    0,
  );
  const activeOrders = userOrders.filter((order) =>
    activeStatuses.has(order.status),
  );
  const sellerProducts = products.filter(
    (product) => product.sellerId === user.id,
  );
  const sellerStock = sellerProducts.reduce(
    (total, product) => total + product.stock,
    0,
  );
  const inventoryValue = sellerProducts.reduce(
    (total, product) => total + product.finalPrice * product.stock,
    0,
  );
  const name = isAdmin
    ? "Administrador"
    : [user.firstName, user.lastName].filter(Boolean).join(" ") || user.email;
  const initials = isAdmin
    ? "AD"
    : `${user.firstName?.[0] ?? ""}${user.lastName?.[0] ?? ""}`.toUpperCase() ||
      "U";
  const roleLabel =
    user.role === "ADMIN"
      ? "Admin"
      : user.role === "VENDEDOR"
        ? "Vendedor"
        : "Cliente";

  return (
    <div className="grid gap-5">
      <DetailToolbar backLabel="Volver a Usuarios" onBack={onBack} />

      <section className="border-2 border-border bg-secondary-background p-4 shadow-[4px_4px_0_#111]">
        <div className="flex flex-wrap items-start gap-5">
          <div className="grid size-24 shrink-0 place-items-center border-2 border-border bg-foreground font-heading text-3xl text-background shadow-[4px_4px_0_#FF4A1C]">
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap gap-2">
              <span className="border border-border bg-background px-2.5 py-1 text-xs font-bold">
                {roleLabel}
              </span>
              <span
                className={`border border-border px-2.5 py-1 text-xs font-bold ${
                  user.active ? "bg-foreground text-background" : "bg-background"
                }`}
              >
                {user.active ? "Activo" : "Inactivo"}
              </span>
            </div>
            <h2 className="mt-3 text-[clamp(1.8rem,4vw,3rem)] font-extrabold leading-[0.95] tracking-[-0.05em]">
              {name}
            </h2>
            {user.companyName ? (
              <p className="mt-1 font-semibold">{user.companyName}</p>
            ) : null}
            <p className="mt-1 text-muted-foreground">{user.email}</p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-4 border-t border-border pt-4 sm:grid-cols-3 lg:grid-cols-5">
          {isAdmin ? (
            <>
              <DetailField label="Email" value={user.email} />
              <DetailField label="Rol" value={roleLabel} />
              <DetailField label="Estado" value={user.active ? "Activo" : "Inactivo"} />
              <DetailField label="Registro" value={formatDate(user.createdAt)} />
              <DetailField label="ID" value={String(user.id)} />
            </>
          ) : (
            <>
              <DetailField label={isVendor ? "RUT" : "RUN"} value={user.run ?? "—"} />
              <DetailField label="Teléfono" value={user.phone ?? "—"} />
              <DetailField
                label="Ciudad"
                value={[user.comunaName, user.regionName].filter(Boolean).join(", ") || "—"}
              />
              <DetailField label="Registro" value={formatDate(user.createdAt)} />
              <DetailField label="ID" value={String(user.id)} />
            </>
          )}
        </div>
      </section>

      {isClient ? (
        <div className="grid gap-4 sm:grid-cols-3">
          <DetailMetric label="Pedidos" value={String(userOrders.length)} />
          <DetailMetric label="Total gastado" value={formatCLP(totalSpent)} />
          <DetailMetric label="Pedidos activos" value={String(activeOrders.length)} />
        </div>
      ) : null}

      {isVendor ? (
        <div className="grid gap-4 sm:grid-cols-3">
          <DetailMetric label="Productos" value={String(sellerProducts.length)} />
          <DetailMetric label="Unidades en stock" value={String(sellerStock)} />
          <DetailMetric label="Valor de inventario" value={formatCLP(inventoryValue)} />
        </div>
      ) : null}

      {isClient ? (
        <DetailPanel title="Pedidos del usuario" subtitle="Últimos movimientos">
          <div className="scrollbar mt-4 overflow-x-auto">
            {userOrders.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Este usuario todavía no tiene pedidos.
              </p>
            ) : (
              <table className="w-full min-w-[640px] border-2 border-border text-sm">
                <thead className="bg-background">
                  <tr className="border-b-2 border-border text-left">
                    <th className="p-2">Pedido</th>
                    <th className="p-2">Productos</th>
                    <th className="p-2">Fecha</th>
                    <th className="p-2">Estado</th>
                    <th className="p-2 text-right">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {userOrders.slice(0, 8).map((order) => (
                    <tr key={order.id} className="border-b border-border last:border-b-0">
                      <td className="p-2 font-bold">#{order.orderNumber}</td>
                      <td className="p-2">
                        {order.items.reduce(
                          (total, item) => total + item.quantity,
                          0,
                        )}{" "}
                        {order.items.length === 1 ? "disco" : "discos"}
                      </td>
                      <td className="p-2 text-muted-foreground">
                        {formatDate(order.createdAt)}
                      </td>
                      <td className="p-2">
                        {ORDER_STATUS_LABELS[order.status] ?? order.status}
                      </td>
                      <td className="p-2 text-right font-semibold">
                        {formatCLP(order.total)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </DetailPanel>
      ) : null}

      {isVendor ? (
        <DetailPanel title="Productos del vendedor" subtitle="Catálogo asignado">
          <div className="scrollbar mt-4 overflow-x-auto">
            {sellerProducts.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Este vendedor todavía no tiene productos.
              </p>
            ) : (
              <table className="w-full min-w-[560px] border-2 border-border text-sm">
                <thead className="bg-background">
                  <tr className="border-b-2 border-border text-left">
                    <th className="p-2">Producto</th>
                    <th className="p-2">Stock</th>
                    <th className="p-2 text-right">Precio</th>
                  </tr>
                </thead>
                <tbody>
                  {sellerProducts.slice(0, 12).map((product) => (
                    <tr key={product.id} className="border-b border-border last:border-b-0">
                      <td className="p-2">
                        <p className="font-bold">{product.title}</p>
                        <p className="text-xs text-muted-foreground">{product.artist}</p>
                      </td>
                      <td className="p-2">{product.stock}</td>
                      <td className="p-2 text-right font-semibold">
                        {formatCLP(product.finalPrice)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </DetailPanel>
      ) : null}

      {user.role === "ADMIN" ? (
        <DetailPanel title="Cuenta de administrador" subtitle="Gestionada fuera del panel">
          <p className="mt-3 text-sm text-muted-foreground">
            Los administradores se crean y gestionan desde la base de datos o el backend.
          </p>
        </DetailPanel>
      ) : null}

      {isAdmin ? null : (
        <DetailPanel title="Dirección guardada" subtitle="Dirección principal">
          <div className="mt-3 border border-border bg-background p-4 text-sm">
            <p className="mono-label text-muted-foreground">Principal</p>
            <p className="mt-2 font-bold">{user.address ?? "Sin dirección registrada"}</p>
            <p className="text-muted-foreground">
              {[user.comunaName, user.regionName].filter(Boolean).join(", ") || "—"}
            </p>
          </div>
        </DetailPanel>
      )}
    </div>
  );
}
