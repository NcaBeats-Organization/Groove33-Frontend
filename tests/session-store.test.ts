import { beforeEach, describe, expect, it, vi } from "vitest";

import { ApiError } from "@/lib/api/client";
import { useSessionStore } from "@/lib/stores/session-store";
import { makeApiUser } from "./fixtures";

const { session, refresh, me, logout } = vi.hoisted(() => ({
  session: vi.fn(),
  refresh: vi.fn(),
  me: vi.fn(),
  logout: vi.fn(),
}));

vi.mock("@/lib/api/auth", () => ({
  authApi: { session, refresh, me, logout },
}));

beforeEach(() => {
  session.mockReset();
  refresh.mockReset();
  me.mockReset();
  logout.mockReset();
  useSessionStore.setState({ user: null, status: "loading" });
});

describe("useSessionStore.refresh", () => {
  it("queda anónimo sin intentar refresh cuando no hay sesión", async () => {
    session.mockResolvedValue({
      authenticated: false,
      canRefresh: false,
      user: null,
    });

    await useSessionStore.getState().refresh();

    expect(useSessionStore.getState()).toMatchObject({
      user: null,
      status: "anonymous",
    });
    expect(refresh).not.toHaveBeenCalled();
  });

  it("carga el usuario cuando la sesión está activa", async () => {
    session.mockResolvedValue({
      authenticated: true,
      canRefresh: false,
      user: makeApiUser(),
    });

    await useSessionStore.getState().refresh();

    expect(useSessionStore.getState().status).toBe("authenticated");
    expect(useSessionStore.getState().user?.email).toBe("cliente@gmail.com");
  });

  it("usa el refresh token cuando falta el access token", async () => {
    session.mockResolvedValue({
      authenticated: false,
      canRefresh: true,
      user: null,
    });
    refresh.mockResolvedValue({ user: makeApiUser() });

    await useSessionStore.getState().refresh();

    expect(refresh).toHaveBeenCalledOnce();
    expect(useSessionStore.getState().status).toBe("authenticated");
    expect(useSessionStore.getState().user?.email).toBe("cliente@gmail.com");
  });

  it("queda anónimo si el refresh token ya no sirve", async () => {
    session.mockResolvedValue({
      authenticated: false,
      canRefresh: true,
      user: null,
    });
    refresh.mockRejectedValue(new Error("Sesión expirada"));

    await useSessionStore.getState().refresh();

    expect(useSessionStore.getState()).toMatchObject({
      user: null,
      status: "anonymous",
    });
  });

  it("usa /auth/me si el backend todavía no tiene /auth/session", async () => {
    session.mockRejectedValue(new ApiError("No encontrado", 404));
    me.mockResolvedValue(makeApiUser());

    await useSessionStore.getState().refresh();

    expect(me).toHaveBeenCalledOnce();
    expect(useSessionStore.getState().status).toBe("authenticated");
  });

  it("queda anónimo si falla la consulta de sesión", async () => {
    session.mockRejectedValue(new Error("network"));

    await useSessionStore.getState().refresh();

    expect(useSessionStore.getState()).toMatchObject({
      user: null,
      status: "anonymous",
    });
  });
});
