import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";

import { AuthGateDialog } from "@/components/auth/auth-gate-dialog";
import { ProfileCompletionGuard } from "@/components/auth/profile-completion-guard";
import { SessionProvider } from "@/components/auth/session-provider";
import { CartProvider } from "@/components/cart/cart-provider";
import { PendingCartAdd } from "@/components/cart/pending-cart-add";
import { ToastViewport } from "@/components/ui/toast-viewport";

import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Groove33 — Discos nuevos y usados",
    template: "%s · Groove33",
  },
  description:
    "Tienda online de vinilos nuevos y usados. Cada disco revisado, descrito y listo para escuchar dos veces.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      data-scroll-behavior="smooth"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="relative isolate flex min-h-full flex-col bg-background text-foreground">
        <SessionProvider>
          <CartProvider>
            <ProfileCompletionGuard>
              {children}
              <AuthGateDialog />
              <PendingCartAdd />
              <ToastViewport />
            </ProfileCompletionGuard>
          </CartProvider>
        </SessionProvider>
      </body>
    </html>
  );
}
