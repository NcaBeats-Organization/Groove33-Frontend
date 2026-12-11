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
};
