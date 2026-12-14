"use client";

import { useEffect, useState } from "react";
import { Eye, Pencil, Plus, Trash2 } from "lucide-react";

import { DashboardPagination } from "@/components/dashboard/dashboard-pagination";
import { scrollDashboardToTop } from "@/components/dashboard/scroll";
import { UserDetailView } from "@/components/dashboard/user-detail-view";
import { UserDialog } from "@/components/dashboard/user-dialog";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { DashboardListSkeleton } from "@/components/ui/skeletons";
import { adminApi } from "@/lib/api/admin";
import type {
  AdminOrder,
  AdminUser,
  PageResponse,
  ProductSummary,
} from "@/lib/api/types";
import { useToastStore } from "@/lib/stores/toast-store";

const PAGE_SIZE = 20;

export function DashboardUsers({
  refreshKey,
  onLoadingChange,
}: {
  refreshKey: number;
  onLoadingChange: (loading: boolean) => void;
}) {
  const toast = useToastStore((state) => state.push);
  const [page, setPage] = useState(0);
  const [data, setData] = useState<PageResponse<AdminUser> | null>(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [detail, setDetail] = useState<{
    user: AdminUser;
    orders: AdminOrder[];
    products: ProductSummary[];
  } | null>(null);
  const [dialog, setDialog] = useState<{
    open: boolean;
    user: AdminUser | null;
  }>({ open: false, user: null });
  const [pendingDelete, setPendingDelete] = useState<AdminUser | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let active = true;
    onLoadingChange(true);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoading(true);

    void adminApi
      .users("", page, PAGE_SIZE)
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
          title: "No se pudieron cargar los usuarios",
          message: "No pudimos cargar la lista de usuarios.",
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
  }, [onLoadingChange, page, refreshKey, reloadKey, toast]);

  async function openDetail(user: AdminUser) {
    onLoadingChange(true);
    try {
      const [ordersPage, productsPage] = await Promise.all([
        adminApi.orders(0, 100).catch(() => null),
        adminApi.products(0, 100).catch(() => null),
      ]);
      setDetail({
        user,
        orders: ordersPage?.content ?? [],
        products: productsPage?.content ?? [],
      });
      scrollDashboardToTop();
    } catch {
      toast({
        title: "No se pudo abrir el usuario",
        message: "No pudimos cargar el detalle del usuario.",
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
      await adminApi.deleteUser(pendingDelete.id);
      toast({
        title: "Usuario desactivado",
        message: `${pendingDelete.email} fue desactivado.`,
      });
      setPendingDelete(null);
      reload();
    } catch {
      toast({
        title: "No se pudo desactivar",
        message: "No pudimos desactivar el usuario.",
        variant: "destructive",
      });
    } finally {
      setDeleting(false);
    }
  }

  if (detail) {
    return (
      <UserDetailView
        user={detail.user}
        orders={detail.orders}
        products={detail.products}
        onBack={() => {
          setDetail(null);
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
        No pudimos cargar los usuarios. Usa el botón Actualizar para
        reintentar.
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="grid gap-4">
      <UsersTable
        users={data.content}
        total={data.totalElements}
        onNew={() => setDialog({ open: true, user: null })}
        onView={(user) => void openDetail(user)}
        onEdit={(user) => setDialog({ open: true, user })}
        onDelete={setPendingDelete}
      />
      <DashboardPagination
        page={data.page}
        totalPages={data.totalPages}
        totalElements={data.totalElements}
        onPageChange={setPage}
      />

      <UserDialog
        open={dialog.open}
        user={dialog.user}
        onOpenChange={(open) =>
          setDialog({ open, user: open ? dialog.user : null })
        }
        onSaved={() => {
          toast({
            title: "Usuario guardado",
            message: "Los datos del usuario se guardaron.",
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
          title="Desactivar usuario"
          description={`“${pendingDelete.email}” no podrá iniciar sesión.`}
          confirmLabel="Desactivar"
          loading={deleting}
          onConfirm={() => void confirmDelete()}
        />
      ) : null}
    </div>
  );
}

function UsersTable({
  users,
  total,
  onNew,
  onView,
  onEdit,
  onDelete,
}: {
  users: AdminUser[];
  total: number;
  onNew: () => void;
  onView: (user: AdminUser) => void;
  onEdit: (user: AdminUser) => void;
  onDelete: (user: AdminUser) => void;
}) {
  return (
    <div className="border-2 border-border bg-secondary-background p-4 shadow-[4px_4px_0_#111]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-heading text-lg">Usuarios</p>
          <p className="text-sm text-muted-foreground">
            {total} usuarios registrados
          </p>
        </div>
        <Button
          type="button"
          variant="default"
          onClick={onNew}
          className="h-auto px-4 py-2.5 text-sm font-bold hover:cursor-pointer"
        >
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
              <tr
                key={item.id}
                className="border-b border-border last:border-b-0"
              >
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
                  {item.role === "ADMIN"
                    ? "Admin"
                    : item.role === "VENDEDOR"
                      ? "Vendedor"
                      : "Cliente"}
                </td>
                <td className="p-2">{item.active ? "Activo" : "Inactivo"}</td>
                <td className="p-2">
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => onView(item)}
                      className="grid size-8 place-items-center border-2 border-border bg-background hover:bg-main hover:cursor-pointer"
                      aria-label="Ver"
                    >
                      <Eye className="size-3.5" />
                    </button>
                    {item.role !== "ADMIN" ? (
                      <>
                        <button
                          type="button"
                          onClick={() => onEdit(item)}
                          className="grid size-8 place-items-center border-2 border-border bg-background hover:bg-main hover:cursor-pointer"
                          aria-label="Editar"
                        >
                          <Pencil className="size-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete(item)}
                          className="grid size-8 place-items-center border-2 border-border bg-background hover:bg-main hover:cursor-pointer"
                          aria-label="Desactivar"
                        >
                          <Trash2 className="size-3.5" />
                        </button>
                      </>
                    ) : null}
                  </div>
                </td>
              </tr>
            ))}
            {users.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className="p-4 text-center text-muted-foreground"
                >
                  No hay usuarios en esta página.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
