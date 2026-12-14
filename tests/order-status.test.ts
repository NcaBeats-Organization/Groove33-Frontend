import { describe, expect, it } from "vitest";

import { isTerminalOrderStatus } from "@/lib/orders/status";

describe("isTerminalOrderStatus", () => {
  it("detiene el seguimiento en estados terminales", () => {
    expect(isTerminalOrderStatus("DELIVERED")).toBe(true);
    expect(isTerminalOrderStatus("PAYMENT_FAILED")).toBe(true);
    expect(isTerminalOrderStatus("CANCELLED")).toBe(true);
    expect(isTerminalOrderStatus("REFUNDED")).toBe(true);
  });

  it("mantiene el polling en estados activos", () => {
    expect(isTerminalOrderStatus("PENDING_PAYMENT")).toBe(false);
    expect(isTerminalOrderStatus("PAID")).toBe(false);
    expect(isTerminalOrderStatus("PREPARING")).toBe(false);
    expect(isTerminalOrderStatus("SHIPPED")).toBe(false);
    expect(isTerminalOrderStatus("IN_TRANSIT")).toBe(false);
  });
});
