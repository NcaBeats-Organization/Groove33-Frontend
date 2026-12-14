"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import { AccountOrdersPanel } from "@/components/account/account-orders-panel";
import { AccountOverview } from "@/components/account/account-overview";
import { AccountProfilePanel } from "@/components/account/account-profile-panel";
import { AccountSecurityPanel } from "@/components/account/account-security-panel";
import { AccountShell } from "@/components/account/account-shell";
import { useAccountData } from "@/components/account/use-account-data";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { authApi } from "@/lib/api/auth";
import { ApiError } from "@/lib/api/client";
import { mapUser, useSessionStore } from "@/lib/stores/session-store";
import { useToastStore } from "@/lib/stores/toast-store";
import type { SessionUser } from "@/lib/types";
import { profileSchema, type ProfileValues } from "@/lib/validation/auth";

export function AccountContent({ user }: { user: SessionUser }) {
  const router = useRouter();
  const signOut = useSessionStore((state) => state.signOut);
  const setUser = useSessionStore((state) => state.setUser);
  const toast = useToastStore((state) => state.push);
  const { orders, addresses, regions, loaded, reload } = useAccountData(
    user.id,
  );
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const hydratedForm = useRef(false);

  const form = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    mode: "onTouched",
    defaultValues: {
      run: user.run ?? "",
      firstName: user.firstName ?? "",
      lastName: user.lastName ?? "",
      phone: "",
      birthDate: user.birthDate ?? "",
      regionId: 0,
      comunaId: 0,
      address: "",
    },
  });

  useEffect(() => {
    if (!loaded || hydratedForm.current) return;
    hydratedForm.current = true;

    const address =
      addresses.find((item) => item.isDefault) ?? addresses[0];
    form.reset({
      run: user.run ?? "",
      firstName: user.firstName ?? "",
      lastName: user.lastName ?? "",
      phone: address?.phone ?? "",
      birthDate: user.birthDate ?? "",
      regionId: address?.regionId ?? 0,
      comunaId: address?.comunaId ?? 0,
      address: address?.street ?? "",
    });
  }, [
    addresses,
    form,
    loaded,
    user.birthDate,
    user.firstName,
    user.lastName,
    user.run,
  ]);

  async function saveProfile(values: ProfileValues) {
    setFormError("");
    try {
      const updated = await authApi.completeProfile({
        ...values,
        birthDate: values.birthDate || undefined,
        phone: values.phone || undefined,
      });
      setUser(mapUser(updated));
      reload();
      toast({
        title: "Datos actualizados",
        message: "Tus datos personales se actualizaron.",
      });
    } catch (error) {
      if (error instanceof ApiError) {
        for (const [field, message] of Object.entries(error.errors)) {
          if (field in values) {
            form.setError(field as keyof ProfileValues, { message });
          }
        }
        if (Object.keys(error.errors).length === 0) {
          setFormError(error.message);
        }
      } else {
        setFormError("No pudimos guardar tus datos.");
      }
    }
  }

  async function handleSignOut() {
    setBusy(true);
    try {
      await signOut();
    } catch {
      // La sesión local ya se limpia en signOut.
    }
    router.push("/");
  }

  async function handleDelete() {
    setBusy(true);
    try {
      await authApi.deleteAccount();
      setUser(null);
      router.push("/");
    } catch {
      toast({
        title: "No se pudo eliminar la cuenta",
        message: "No pudimos eliminar tu cuenta.",
        variant: "destructive",
      });
      setBusy(false);
    }
  }

  const pendingPayments = orders.filter(
    (order) => order.status === "PENDING_PAYMENT",
  ).length;
  const defaultAddress =
    addresses.find((address) => address.isDefault) ?? addresses[0];

  return (
    <>
      <AccountShell>
        <AccountOverview
          user={user}
          ordersCount={orders.length}
          pendingPayments={pendingPayments}
        />
        <AccountOrdersPanel orders={orders} />
        <AccountProfilePanel
          form={form}
          regions={regions}
          formError={formError}
          defaultAddress={defaultAddress}
          onSubmit={saveProfile}
        />
        <AccountSecurityPanel
          user={user}
          busy={busy}
          onSignOut={() => void handleSignOut()}
          onDelete={() => setDeleteOpen(true)}
        />
      </AccountShell>

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="¿Eliminar tu cuenta?"
        description="Se borrarán tus datos personales. Esta acción no se puede deshacer."
        confirmLabel="Eliminar mi cuenta"
        loading={busy}
        onConfirm={() => void handleDelete()}
      />
    </>
  );
}
