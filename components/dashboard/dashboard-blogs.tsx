"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { Eye, Pencil, Plus, Trash2 } from "lucide-react";

import { BlogDetailView } from "@/components/dashboard/blog-detail-view";
import { BlogDialog } from "@/components/dashboard/blog-dialog";
import { DashboardPagination } from "@/components/dashboard/dashboard-pagination";
import { scrollDashboardToTop } from "@/components/dashboard/scroll";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { DashboardListSkeleton } from "@/components/ui/skeletons";
import { adminApi } from "@/lib/api/admin";
import type { Blog, BlogSummary, PageResponse } from "@/lib/api/types";
import { useToastStore } from "@/lib/stores/toast-store";

const PAGE_SIZE = 20;

export function DashboardBlogs({
  refreshKey,
  onLoadingChange,
}: {
  refreshKey: number;
  onLoadingChange: (loading: boolean) => void;
}) {
  const toast = useToastStore((state) => state.push);
  const [page, setPage] = useState(0);
  const [data, setData] = useState<PageResponse<BlogSummary> | null>(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [detail, setDetail] = useState<Blog | null>(null);
  const [dialog, setDialog] = useState<{
    open: boolean;
    blog: BlogSummary | null;
  }>({ open: false, blog: null });
  const [pendingDelete, setPendingDelete] = useState<BlogSummary | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let active = true;
    onLoadingChange(true);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoading(true);

    void adminApi
      .blogs("", page, PAGE_SIZE)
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
          title: "No se pudieron cargar los blogs",
          message: "No pudimos cargar la lista de blogs.",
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

  async function openDetail(blog: BlogSummary) {
    onLoadingChange(true);
    try {
      const item = await adminApi.blog(blog.id);
      setDetail(item);
      scrollDashboardToTop();
    } catch {
      toast({
        title: "No se pudo abrir el blog",
        message: "No pudimos cargar el detalle del blog.",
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
      await adminApi.deleteBlog(pendingDelete.id);
      toast({
        title: "Blog eliminado",
        message: `${pendingDelete.title} se eliminó.`,
      });
      setPendingDelete(null);
      reload();
    } catch {
      toast({
        title: "No se pudo eliminar",
        message: "No pudimos eliminar el blog.",
        variant: "destructive",
      });
    } finally {
      setDeleting(false);
    }
  }

  if (detail) {
    return (
      <BlogDetailView
        blog={detail}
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
        No pudimos cargar los blogs. Usa el botón Actualizar para reintentar.
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="grid gap-4">
      <BlogsTable
        blogs={data.content}
        total={data.totalElements}
        onNew={() => setDialog({ open: true, blog: null })}
        onView={(blog) => void openDetail(blog)}
        onEdit={(blog) => setDialog({ open: true, blog })}
        onDelete={setPendingDelete}
      />
      <DashboardPagination
        page={data.page}
        totalPages={data.totalPages}
        totalElements={data.totalElements}
        onPageChange={setPage}
      />

      <BlogDialog
        open={dialog.open}
        blog={dialog.blog}
        onOpenChange={(open) =>
          setDialog({ open, blog: open ? dialog.blog : null })
        }
        onSaved={() => {
          toast({
            title: "Blog guardado",
            message: "Los cambios del blog se guardaron.",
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
          title="Eliminar blog"
          description={`“${pendingDelete.title}” se eliminará del blog. Esta acción no se puede deshacer.`}
          confirmLabel="Eliminar"
          loading={deleting}
          onConfirm={() => void confirmDelete()}
        />
      ) : null}
    </div>
  );
}

function BlogsTable({
  blogs,
  total,
  onNew,
  onView,
  onEdit,
  onDelete,
}: {
  blogs: BlogSummary[];
  total: number;
  onNew: () => void;
  onView: (blog: BlogSummary) => void;
  onEdit: (blog: BlogSummary) => void;
  onDelete: (blog: BlogSummary) => void;
}) {
  return (
    <div className="border-2 border-border bg-secondary-background p-4 shadow-[4px_4px_0_#111]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-heading text-lg">Blogs</p>
          <p className="text-sm text-muted-foreground">
            {total} artículos publicados
          </p>
        </div>
        <Button
          type="button"
          variant="default"
          onClick={onNew}
          className="h-auto px-4 py-2.5 text-sm font-bold hover:cursor-pointer"
        >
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
              <tr
                key={blog.id}
                className="border-b border-border last:border-b-0"
              >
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
                        style={{
                          backgroundColor: blog.coverColor,
                          color: blog.coverTextColor,
                        }}
                      >
                        G33
                      </div>
                    )}
                  </div>
                </td>
                <td className="p-2 font-bold">{blog.title}</td>
                <td className="p-2">
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => onView(blog)}
                      className="grid size-8 place-items-center border-2 border-border bg-background hover:bg-main hover:cursor-pointer"
                      aria-label="Ver"
                    >
                      <Eye className="size-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onEdit(blog)}
                      className="grid size-8 place-items-center border-2 border-border bg-background hover:bg-main hover:cursor-pointer"
                      aria-label="Editar"
                    >
                      <Pencil className="size-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(blog)}
                      className="grid size-8 place-items-center border-2 border-border bg-background hover:bg-main hover:cursor-pointer"
                      aria-label="Eliminar"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {blogs.length === 0 ? (
              <tr>
                <td
                  colSpan={3}
                  className="p-4 text-center text-muted-foreground"
                >
                  No hay blogs en esta página.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
