import { AuthShell } from "@/components/auth/auth-shell";
import { LoginForm } from "@/components/auth/login-form";

export const instant = false;

export const metadata = {
  title: "Ingresar",
  description: "Ingresa a tu cuenta de Groove33.",
};

export default function LoginPage() {
  return (
    <AuthShell>
      <LoginForm />
    </AuthShell>
  );
}
