"use client";

import { Menu, ShoppingBag } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

import { UserAvatar } from "@/components/auth/user-avatar";
import { Container } from "@/components/layout/container";
import { buttonVariants } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { formatCLP } from "@/lib/format";
import { useCartStore } from "@/lib/stores/cart-store";
import { useSessionStore } from "@/lib/stores/session-store";
import { navLinks, site } from "@/lib/site";
import { cn } from "@/lib/utils";

function isActive(pathname: string, href: string) {
  const path = href.split("?")[0];
  if (path === "/") return pathname === "/";
  return pathname === path || pathname.startsWith(`${path}/`);
}

export function SiteHeader() {
  const pathname = usePathname();
  const totalItems = useCartStore((state) =>
    state.items.reduce((total, item) => total + item.quantity, 0),
  );
  const hydrated = useCartStore((state) => state.hydrated);
  const user = useSessionStore((state) => state.user);
  const [open, setOpen] = useState(false);
  const cartLabel = `Carrito (${hydrated ? totalItems : 0})`;
  const firstName = user ? user.name.split(/\s+/)[0] : "";
  const accountLabel = user ? `Hola, ${firstName}` : "Ingresar";
  const accountHref = user
    ? user.role === "ADMIN"
      ? "/admin"
      : user.role === "VENDEDOR"
        ? "/vendedor"
        : "/mi-cuenta"
    : "/ingresar";

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background">
      <Container className="flex flex-wrap items-center justify-between gap-4 px-4 py-4 md:px-8">
        <Link
          href="/"
          className="text-[28px] font-extrabold leading-none tracking-[-0.05em]"
        >
          {site.name.toUpperCase()}
        </Link>

        <nav className="hidden items-center gap-7 text-sm font-medium lg:flex">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "border-b-[3px] pb-1 transition-colors",
                isActive(pathname, link.href)
                  ? "border-main"
                  : "border-transparent hover:border-border/40",
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          {user?.role === "CLIENTE" ? (
            <Link
              href="/mi-cuenta#wallet"
              className="hidden border border-border bg-secondary-background px-3 py-2 text-xs font-bold hover:bg-main lg:block"
            >
              Saldo {formatCLP(user.walletBalance)}
            </Link>
          ) : null}
          <Link
            href={accountHref}
            aria-label={user ? (user.role === "ADMIN" ? "Panel admin" : user.role === "VENDEDOR" ? "Panel vendedor" : "Mi cuenta") : "Ingresar"}
            className="group hidden items-center gap-2 sm:flex sm:w-[156px] sm:justify-end"
          >
            {user ? <UserAvatar user={user} size={28} /> : null}
            <span className="max-w-full truncate border-b border-transparent pb-1 text-sm font-semibold group-hover:border-border group-focus-visible:border-border">
              {accountLabel}
            </span>
          </Link>
          <Link
            href="/carrito"
            className="flex min-w-[128px] items-center justify-center gap-2 border border-border bg-main px-3 py-2.5 text-sm font-bold text-main-foreground shadow-[4px_4px_0_#111] transition-transform hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none md:min-w-[148px] md:px-4"
          >
            <ShoppingBag className="size-4" aria-hidden />
            {cartLabel}
          </Link>

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger
              className="inline-flex size-10 items-center justify-center border border-border bg-background lg:hidden"
              aria-label="Abrir menú"
            >
              <Menu className="size-5" />
            </SheetTrigger>
            <SheetContent
              side="left"
              className="w-[86%] border-r-2 bg-background p-0 sm:max-w-sm"
            >
              <SheetHeader className="border-b border-border p-5">
                <SheetTitle className="text-2xl font-extrabold tracking-[-0.05em]">
                  {site.name.toUpperCase()}
                </SheetTitle>
                <SheetDescription className="mono-label text-muted-foreground">
                  Discos nuevos y usados
                </SheetDescription>
              </SheetHeader>
              <nav className="flex flex-col">
                {navLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className={cn(
                      "border-b border-border px-5 py-4 text-lg font-semibold",
                      isActive(pathname, link.href) && "bg-main",
                    )}
                  >
                    {link.label}
                  </Link>
                ))}
                <Link
                  href={accountHref}
                  onClick={() => setOpen(false)}
                  className="flex min-w-0 items-center gap-3 border-b border-border px-5 py-4 text-lg font-semibold"
                >
                  {user ? <UserAvatar user={user} size={30} /> : null}
                  <span className="truncate">{accountLabel}</span>
                </Link>
                {user?.role === "CLIENTE" ? (
                  <Link
                    href="/mi-cuenta#wallet"
                    onClick={() => setOpen(false)}
                    className="flex items-center justify-between gap-3 border-b border-border px-5 py-4 text-sm font-semibold"
                  >
                    <span>Saldo Groove33</span>
                    <span>{formatCLP(user.walletBalance)}</span>
                  </Link>
                ) : null}
              </nav>
              <div className="mt-auto grid gap-3 p-5">
                <Link
                  href="/carrito"
                  onClick={() => setOpen(false)}
                  className={cn(
                    buttonVariants({ variant: "noShadow" }),
                    "h-auto justify-center border border-border bg-main px-4 py-3 text-sm font-bold",
                  )}
                >
                  Ver carrito ({hydrated ? totalItems : 0})
                </Link>
                <p className="mono-label text-muted-foreground">
                  {site.addressFull}
                </p>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </Container>
    </header>
  );
}
