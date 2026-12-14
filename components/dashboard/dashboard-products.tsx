"use client";

import { useEffect, useState } from "react";
import { Eye, Pencil, Plus, Trash2 } from "lucide-react";

import { DashboardPagination } from "@/components/dashboard/dashboard-pagination";
import { ProductDetailView } from "@/components/dashboard/product-detail-view";
import { ProductDialog } from "@/components/dashboard/product-dialog";
import { scrollDashboardToTop } from "@/components/dashboard/scroll";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { DashboardListSkeleton } from "@/components/ui/skeletons";
import { adminApi, vendorApi } from "@/lib/api/admin";
import { catalogApi } from "@/lib/api/catalog";
import type {
  AdminOrder,
  AdminUser,
  Category,
  PageResponse,
  ProductDetail,
  ProductSummary,
} from "@/lib/api/types";
import { formatCLP } from "@/lib/format";
import { useToastStore } from "@/lib/stores/toast-store";
import { cn } from "@/lib/utils";

const PAGE_SIZE = 20;

export function DashboardProducts({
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
  const [data, setData] = useState<PageResponse<ProductSummary> | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [sellers, setSellers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [detail, setDetail] = useState<{
    product: ProductDetail;
    orders: AdminOrder[];
  } | null>(null);
  const [dialog, setDialog] = useState<{
    open: boolean;
    product: ProductDetail | null;
  }>({ open: false, product: null });
  const [pendingDelete, setPendingDelete] =
    useState<ProductSummary | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let active = true;
    onLoadingChange(true);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoading(true);

    const request =
      role === "ADMIN"
        ? adminApi.products(page, PAGE_SIZE)
        : vendorApi.products("", page, PAGE_SIZE);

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
          title: "No se pudieron cargar los productos",
          message: "No pudimos cargar la lista de productos.",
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

  async function openView(product: ProductSummary) {
    try {
      const [item, ordersPage] = await Promise.all([
        catalogApi.product(product.slug),
        adminApi.orders(0, 100).catch(() => null),
      ]);
      setDetail({ product: item, orders: ordersPage?.content ?? [] });
      scrollDashboardToTop();
    } catch {
      toast({
        title: "No se pudo abrir el producto",
        message: "No pudimos cargar el detalle del producto.",
        variant: "destructive",
      });
    }
  }

  async function loadDialogData() {
    const [categoryItems, sellersPage] = await Promise.all([
      categories.length > 0
        ? Promise.resolve(categories)
        : catalogApi.categories(),
      role === "ADMIN" && sellers.length === 0
        ? adminApi.users("", 0, 50)
        : Promise.resolve(null),
    ]);

    setCategories(categoryItems);
    if (sellersPage) {
      setSellers(
        sellersPage.content.filter((item) => item.role === "VENDEDOR"),
      );
    }
  }

  async function openNew() {
    onLoadingChange(true);
    try {
      await loadDialogData();
      setDialog({ open: true, product: null });
    } catch {
      toast({
        title: "No se pudo abrir el formulario",
        message: "No pudimos cargar categorías y vendedores.",
        variant: "destructive",
      });
    } finally {
      onLoadingChange(false);
    }
  }

  async function openEdit(product: ProductSummary) {
    onLoadingChange(true);
    try {
      const item = await catalogApi.product(product.slug);
      await loadDialogData();
      setDialog({ open: true, product: item });
    } catch {
      toast({
        title: "No se pudo cargar el producto",
        message: "No pudimos cargar el producto.",
        variant: "destructive",
      });
    } finally {
      onLoadingChange(false);
    }
  }

  function reload() {
    setReloadKey((value) => value + 1);
  }

  async function confirmDelete() {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      if (role === "ADMIN") {
        await adminApi.deleteProduct(pendingDelete.id);
      } else {
        await vendorApi.deleteProduct(pendingDelete.id);
      }
      toast({
        title: "Producto eliminado",
        message: `${pendingDelete.title} se eliminó del catálogo.`,
      });
      setPendingDelete(null);
      reload();
    } catch {
      toast({
        title: "No se pudo eliminar",
        message: "No pudimos eliminar el producto.",
        variant: "destructive",
      });
    } finally {
      setDeleting(false);
    }
  }

  if (detail) {
    return (
      <ProductDetailView
        product={detail.product}
        orders={detail.orders}
        onBack={() => {
          setDetail(null);
          reload();
          scrollDashboardToTop();
        }}
      />
    );
  }

  if (loading && !data) {
    return <DashboardListSkeleton />;
  }

  if (failed && !data) {
    return (
      <div className="border-2 border-border bg-secondary-background p-6 text-sm text-muted-foreground shadow-[4px_4px_0_#111]">
        No pudimos cargar los productos. Usa el botón Actualizar para
        reintentar.
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="grid gap-4">
      <ProductsTable
        products={data.content}
        total={data.totalElements}
        role={role}
        criticalStockThreshold={5}
        onNew={() => void openNew()}
        onView={(product) => void openView(product)}
        onEdit={(product) => void openEdit(product)}
        onDelete={setPendingDelete}
      />
      <DashboardPagination
        page={data.page}
        totalPages={data.totalPages}
        totalElements={data.totalElements}
        onPageChange={setPage}
      />

      <ProductDialog
        role={role}
        open={dialog.open}
        product={dialog.product}
        categories={categories}
        sellers={sellers}
        onOpenChange={(open) =>
          setDialog({ open, product: open ? dialog.product : null })
        }
        onSaved={() => {
          toast({
            title: "Producto guardado",
            message: "Los cambios se guardaron correctamente.",
          });
          reload();
        }}
      />

      {pendingDelete ? (
        <ConfirmDialog
          open
          onOpenChange={(open) => {
            if (!open) setPendingDelete(null);
          }}
          title="Eliminar producto"
          description={`“${pendingDelete.title}” se eliminará del catálogo. Los pedidos históricos se conservan.`}
          confirmLabel="Eliminar"
          loading={deleting}
          onConfirm={() => void confirmDelete()}
        />
      ) : null}
    </div>
  );
}

function ProductsTable({
  products,
  total,
  role,
  criticalStockThreshold,
  onNew,
  onView,
  onEdit,
  onDelete,
}: {
  products: ProductSummary[];
  total: number;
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
          <p className="text-sm text-muted-foreground">
            {total} discos en el catálogo
          </p>
        </div>
        <Button
          type="button"
          variant="default"
          onClick={onNew}
          className="h-auto px-4 py-2.5 text-sm font-bold hover:cursor-pointer"
        >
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
              <tr
                key={product.id}
                className="border-b border-border last:border-b-0"
              >
                <td className="p-2 font-mono text-xs">{product.sku}</td>
                <td className="p-2">
                  <p className="font-bold">{product.title}</p>
                  <p className="text-xs text-muted-foreground">
                    {product.artist}
                  </p>
                </td>
                {role === "ADMIN" ? (
                  <td className="p-2">{product.sellerName ?? "Groove33"}</td>
                ) : null}
                <td className="p-2">{product.categoryName}</td>
                <td className="p-2">{formatCLP(product.finalPrice)}</td>
                <td
                  className={cn(
                    "p-2 font-bold",
                    product.stock <= criticalStockThreshold && "text-main",
                  )}
                >
                  {product.stock}
                </td>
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
                      <button
                        type="button"
                        onClick={() => onEdit(product)}
                        className="grid size-8 place-items-center border-2 border-border bg-background hover:bg-main hover:cursor-pointer"
                        aria-label="Editar"
                      >
                        <Pencil className="size-3.5" />
                      </button>
                    ) : null}
                    <button
                      type="button"
                      onClick={() => onDelete(product)}
                      className="grid size-8 place-items-center border-2 border-border bg-background hover:bg-main hover:cursor-pointer"
                      aria-label="Eliminar"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {products.length === 0 ? (
              <tr>
                <td
                  colSpan={role === "ADMIN" ? 7 : 6}
                  className="p-4 text-center text-muted-foreground"
                >
                  No hay productos en esta página.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
