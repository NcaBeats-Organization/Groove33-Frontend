import { AuthShell } from "@/components/auth/auth-shell";
import { RegisterForm } from "@/components/auth/register-form";

export const metadata = {
  title: "Crear cuenta",
  description: "Crea tu cuenta en Groove33 y guarda tus discos favoritos.",
};

export default function RegisterPage() {
  return (
    <AuthShell
      title="Tu colección empieza aquí."
      subtitle="Guarda tus favoritos y sigue tus pedidos."
    >
      <RegisterForm />
    </AuthShell>
  );
}
