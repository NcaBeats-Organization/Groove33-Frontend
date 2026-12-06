import { AuthShell } from "@/components/auth/auth-shell";
import { CompleteProfileForm } from "@/components/auth/complete-profile-form";

export const metadata = {
  title: "Completar perfil",
  description: "Completa tus datos para activar tu cuenta Groove33.",
};

export default function CompleteProfilePage() {
  return (
    <AuthShell
      title="Ya casi eres parte."
      subtitle="Completa tu RUN, dirección y preferencias para terminar tu cuenta."
    >
      <CompleteProfileForm />
    </AuthShell>
  );
}
