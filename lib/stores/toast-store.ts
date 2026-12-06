import { create } from "zustand";

export type ToastVariant = "default" | "destructive";

export interface ToastInput {
  title?: string;
  message: string;
  variant?: ToastVariant;
  href?: string;
  linkLabel?: string;
}

interface Toast extends ToastInput {
  id: number;
  leaving?: boolean;
}

interface ToastStore {
  toasts: Toast[];
  push: (input: ToastInput | string) => void;
  dismiss: (id: number) => void;
  remove: (id: number) => void;
}

let nextId = 1;

export const useToastStore = create<ToastStore>((set) => {
  const dismiss = (id: number) => {
    let shouldRemove = false;

    set((state) => {
      const toast = state.toasts.find((item) => item.id === id);
      if (!toast || toast.leaving) return state;

      shouldRemove = true;
      return {
        toasts: state.toasts.map((item) =>
          item.id === id ? { ...item, leaving: true } : item,
        ),
      };
    });

    if (shouldRemove) {
      setTimeout(() => {
        set((state) => ({
          toasts: state.toasts.filter((item) => item.id !== id),
        }));
      }, 220);
    }
  };

  return {
    toasts: [],
    push: (input) => {
      const id = nextId++;
      const toast = typeof input === "string" ? { message: input } : input;
      set((state) => ({ toasts: [...state.toasts, { ...toast, id }] }));
      setTimeout(() => dismiss(id), 4200);
    },
    dismiss,
    remove: (id) =>
      set((state) => ({
        toasts: state.toasts.filter((toast) => toast.id !== id),
      })),
  };
});
