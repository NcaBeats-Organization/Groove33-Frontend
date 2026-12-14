"use client";

import { useEffect, useState, type ReactNode } from "react";

import { Container } from "@/components/layout/container";
import { cn } from "@/lib/utils";

const sidebarLinks = [
  { href: "#resumen", label: "Resumen" },
  { href: "#pedidos", label: "Pedidos" },
  { href: "#datos", label: "Datos personales" },
  { href: "#cuenta", label: "Cuenta y preferencias" },
];

export function AccountShell({ children }: { children: ReactNode }) {
  const [activeSection, setActiveSection] = useState("#resumen");

  useEffect(() => {
    const content = document.getElementById("account-content");
    const sections = sidebarLinks.flatMap((link) => {
      const section = document.querySelector<HTMLElement>(link.href);
      return section ? [{ href: link.href, section }] : [];
    });

    const updateActiveSection = () => {
      const headerBottom =
        document.querySelector("header")?.getBoundingClientRect().bottom ?? 0;
      const offset = headerBottom + 24;
      let current = sidebarLinks[0].href;

      for (const { href, section } of sections) {
        if (section.getBoundingClientRect().top <= offset) current = href;
      }

      const contentScrolls =
        content !== null && content.scrollHeight > content.clientHeight + 1;
      const atBottom = contentScrolls
        ? content.scrollTop + content.clientHeight >= content.scrollHeight - 2
        : window.innerHeight + window.scrollY >=
          document.documentElement.scrollHeight - 2;

      if (atBottom) current = sidebarLinks[sidebarLinks.length - 1].href;
      setActiveSection(current);
    };

    content?.addEventListener("scroll", updateActiveSection, { passive: true });
    window.addEventListener("scroll", updateActiveSection, { passive: true });
    window.addEventListener("resize", updateActiveSection);

    return () => {
      content?.removeEventListener("scroll", updateActiveSection);
      window.removeEventListener("scroll", updateActiveSection);
      window.removeEventListener("resize", updateActiveSection);
    };
  }, []);

  return (
    <Container className="lg:h-[calc(100svh-113px)] lg:overflow-hidden">
      <div className="grid lg:h-full lg:grid-cols-[260px_1fr]">
        <aside
          id="account-sidebar"
          className="scrollbar min-w-0 border-b border-border lg:h-full lg:overflow-y-auto lg:border-b-0 lg:border-r"
        >
          <nav
            aria-label="Cuenta"
            className="scrollbar flex overflow-x-auto lg:flex-col"
          >
            {sidebarLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                aria-current={
                  activeSection === link.href ? "page" : undefined
                }
                onClick={() => setActiveSection(link.href)}
                className={cn(
                  "shrink-0 whitespace-nowrap border-r border-border px-5 py-4 font-medium last:border-r-0 hover:bg-secondary-background lg:border-r-0 lg:border-b",
                  activeSection === link.href &&
                    "bg-main font-bold hover:bg-main",
                )}
              >
                {link.label}
              </a>
            ))}
          </nav>
        </aside>

        <div
          id="account-content"
          className="scrollbar min-w-0 lg:h-full lg:overflow-y-auto"
        >
          {children}
        </div>
      </div>
    </Container>
  );
}
