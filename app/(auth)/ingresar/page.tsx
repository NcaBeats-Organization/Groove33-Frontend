import { AuthShell } from "@/components/auth/auth-shell";
import { LoginForm } from "@/components/auth/login-form";

export const metadata = {
  title: "Ingresar",
  description: "Ingresa a tu cuenta de Groove33.",
};

export default function LoginPage() {
  return (
    <AuthShell
      title="Vuelve a la bodega."
      subtitle="Revisa tus pedidos, tus pagos pendientes y tu lista de deseos."
    >
      <LoginForm />
    </AuthShell>
  );
}
