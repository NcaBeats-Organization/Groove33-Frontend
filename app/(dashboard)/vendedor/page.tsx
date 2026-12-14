import { DashboardScreen } from "@/components/dashboard/dashboard-screen";

export const instant = false;

export const metadata = {
  title: "Panel vendedor",
  description: "Administra tus productos, stock y pedidos en Groove33.",
};

export default function VendorDashboardPage() {
  return <DashboardScreen role="VENDEDOR" />;
}
