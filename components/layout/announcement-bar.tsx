import { site } from "@/lib/site";

export function AnnouncementBar() {
  return (
    <div className="border-b border-border bg-foreground py-2.5 text-background">
      <div className="container-g33 flex flex-wrap items-center justify-between gap-2 border-0 px-4 md:px-8">
        <span className="mono-label">{site.shippingLabel}</span>
        <span className="mono-label">Nuevos · Usados</span>
        <span className="mono-label hidden sm:block">
          Retiro: {site.address}
        </span>
      </div>
    </div>
  );
}
