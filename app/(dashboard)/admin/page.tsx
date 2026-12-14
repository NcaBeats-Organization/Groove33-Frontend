import { DashboardScreen } from "@/components/dashboard/dashboard-screen";

export const instant = false;

export const metadata = {
  title: "Panel admin",
  description: "Administra usuarios, productos, pedidos y blogs de Groove33.",
};

export default function AdminDashboardPage() {
  return <DashboardScreen role="ADMIN" />;
}
