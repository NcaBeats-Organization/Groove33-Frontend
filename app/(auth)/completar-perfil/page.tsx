import { AuthShell } from "@/components/auth/auth-shell";
import { CompleteProfileExit } from "@/components/auth/complete-profile-exit";
import { CompleteProfileForm } from "@/components/auth/complete-profile-form";

export const instant = false;

export const metadata = {
  title: "Completar perfil",
  description: "Completa tus datos para activar tu cuenta Groove33.",
};

export default function CompleteProfilePage() {
  return (
    <AuthShell size="wide" storeButton={false} topLeft={<CompleteProfileExit />}>
      <CompleteProfileForm />
    </AuthShell>
  );
}
