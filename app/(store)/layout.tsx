import { StoreAccessGuard } from "@/components/auth/store-access-guard";
import { AnnouncementBar } from "@/components/layout/announcement-bar";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";

export default function StoreLayout({ children }: LayoutProps<"/">) {
  return (
    <StoreAccessGuard>
      <AnnouncementBar />
      <SiteHeader />
      <main className="flex-1">{children}</main>
      <SiteFooter />
    </StoreAccessGuard>
  );
}
