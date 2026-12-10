import { CoverArt } from "@/components/store/cover-art";
import { DetailField, DetailMetric, DetailPanel, DetailToolbar } from "@/components/dashboard/detail-ui";
import { toProduct } from "@/lib/api/mappers";
import type { Order, ProductDetail } from "@/lib/api/types";
import { formatCLP } from "@/lib/format";
import { ORDER_STATUS_LABELS } from "@/lib/orders/status";
import { conditionWithLabel } from "@/lib/product-condition";

export function ProductDetailView({
  product,
  orders,
  onBack,
}: {
  product: ProductDetail;
  orders: Order[];
  onBack: () => void;
}) {
  const productOrders = orders.filter((order) =>
    order.items.some((item) => item.productId === product.id),
  );
  const soldUnits = productOrders.reduce(
    (total, order) =>
      total +
      order.items
        .filter((item) => item.productId === product.id)
        .reduce((sum, item) => sum + item.quantity, 0),
    0,
  );

  return (
    <div className="grid gap-5">
      <DetailToolbar backLabel="Volver a Productos" onBack={onBack} />

      <section className="border-2 border-border bg-secondary-background p-4 shadow-[4px_4px_0_#111]">
        <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
          <div className="mx-auto w-full max-w-[280px]">
            <CoverArt product={toProduct(product)} shadow />
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap gap-2">
              <span className="border border-border bg-foreground px-2.5 py-1 text-xs font-bold text-background">
                {product.active ? "Publicado" : "Suspendido"}
              </span>
              {product.stock === 0 ? (
                <span className="border border-border bg-main px-2.5 py-1 text-xs font-bold">
                  Sin stock
                </span>
              ) : product.stock === 1 ? (
                <span className="border border-border bg-background px-2.5 py-1 text-xs font-bold">
                  Última unidad
                </span>
              ) : null}
              {product.featured ? (
                <span className="border border-border bg-background px-2.5 py-1 text-xs font-bold">
                  Destacado
                </span>
              ) : null}
            </div>

            <h2 className="mt-3 text-[clamp(2rem,4vw,3.5rem)] font-extrabold leading-[0.92] tracking-[-0.05em]">
              {product.title}
            </h2>
            <p className="mt-1 text-xl font-semibold">{product.artist}</p>
            <p className="mt-4 text-3xl font-extrabold tracking-[-0.04em]">
              {formatCLP(product.finalPrice)}
            </p>

            <div className="mt-5 grid grid-cols-2 gap-4 border-t border-border pt-4 sm:grid-cols-3">
              <DetailField label="Código" value={product.sku} />
              <DetailField
                label="Vendedor"
                value={product.sellerName ?? "Groove33"}
              />
              <DetailField label="Categoría" value={product.categoryName} />
              <DetailField
                label="Stock"
                value={`${product.stock} ${product.stock === 1 ? "unidad" : "unidades"}`}
              />
              <DetailField label="Formato" value={product.format} />
              <DetailField
                label="Estado"
                value={conditionWithLabel(product.condition)}
              />
              <DetailField
                label="Año"
                value={product.releaseYear ? String(product.releaseYear) : "—"}
              />
              <DetailField label="Sello" value={product.label ?? "—"} />
            </div>

            <div className="mt-4 border-t border-border pt-4">
              <p className="mono-label text-muted-foreground">Descripción</p>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                {product.description || "Sin descripción."}
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="grid gap-4 sm:grid-cols-3">
        <DetailMetric label="Stock actual" value={String(product.stock)} />
        <DetailMetric label="Unidades vendidas" value={String(soldUnits)} />
        <DetailMetric label="Pedidos" value={String(productOrders.length)} />
      </div>

      <DetailPanel
        title="Pedidos que incluyen este disco"
        subtitle="Últimos movimientos"
      >
        <div className="scrollbar mt-4 overflow-x-auto">
          {productOrders.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Este disco todavía no aparece en pedidos.
            </p>
          ) : (
            <table className="w-full min-w-[640px] border-2 border-border text-sm">
              <thead className="bg-background">
                <tr className="border-b-2 border-border text-left">
                  <th className="p-2">Pedido</th>
                  <th className="p-2">Cliente</th>
                  <th className="p-2">Fecha</th>
                  <th className="p-2">Estado</th>
                  <th className="p-2 text-right">Total</th>
                </tr>
              </thead>
              <tbody>
                {productOrders.slice(0, 8).map((order) => (
                  <tr key={order.id} className="border-b border-border last:border-b-0">
                    <td className="p-2 font-bold">#{order.orderNumber}</td>
                    <td className="p-2">{order.shippingRecipient}</td>
                    <td className="p-2 text-muted-foreground">
                      {new Intl.DateTimeFormat("es-CL").format(
                        new Date(order.createdAt),
                      )}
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
    </div>
  );
}
