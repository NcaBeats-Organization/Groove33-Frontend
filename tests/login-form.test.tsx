import type { ReactNode } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { LoginForm } from "@/components/auth/login-form";
import { useSessionStore } from "@/lib/stores/session-store";

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    refresh: vi.fn(),
    back: vi.fn(),
    prefetch: vi.fn(),
  }),
}));

vi.mock("next/link", () => ({
  default: ({ href, children, ...props }: { href: string; children: ReactNode }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

beforeEach(() => {
  useSessionStore.setState({ user: null, status: "anonymous" });
  window.history.replaceState({}, "", "/ingresar");
  vi.stubEnv("NEXT_PUBLIC_API_URL", "https://api.test");
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("LoginForm", () => {
  it("actualiza el estado del formulario al escribir", async () => {
    const user = userEvent.setup();

    render(<LoginForm />);

    const email = screen.getByLabelText("Email");
    const password = screen.getByLabelText("Contraseña");

    await user.type(email, "cliente@gmail.com");
    await user.type(password, "Clave123");

    expect(email).toHaveValue("cliente@gmail.com");
    expect(password).toHaveValue("Clave123");
  });

  it("el enlace de Google apunta al backend de OAuth", () => {
    render(<LoginForm />);

    const link = screen.getByRole("link", {
      name: /continuar con google/i,
    });

    expect(link).toHaveAttribute(
      "href",
      "https://api.test/oauth2/authorization/google",
    );
  });

  it("no muestra el error de Google sin ?error=oauth", () => {
    render(<LoginForm />);

    expect(
      screen.queryByText(
        /No pudimos completar el inicio de sesión con Google/i,
      ),
    ).not.toBeInTheDocument();
  });

  it("muestra el error de Google con ?error=oauth", async () => {
    window.history.pushState({}, "", "/ingresar?error=oauth");

    render(<LoginForm />);

    expect(
      await screen.findByText(
        /No pudimos completar el inicio de sesión con Google/i,
      ),
    ).toBeInTheDocument();
  });
});
