import { apiFetch, jsonBody } from "@/lib/api/client";

export const formsApi = {
  contact: (payload: {
    name: string;
    email: string;
    subject: string;
    message: string;
  }) =>
    apiFetch<void>("/api/v1/contact", {
      method: "POST",
      body: jsonBody(payload),
    }),
  newsletter: (email: string) =>
    apiFetch<{ emailSent: boolean }>("/api/v1/newsletter", {
      method: "POST",
      body: jsonBody({ email }),
    }),
};
