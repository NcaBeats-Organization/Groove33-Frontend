"use client";

import { usePathname } from "next/navigation";

import { SiteFooter } from "@/components/layout/site-footer";

export function StoreFooterGate() {
  const pathname = usePathname();
  const immersivePage = pathname === "/mi-cuenta";

  return <SiteFooter className={immersivePage ? "lg:hidden" : undefined} />;
}
