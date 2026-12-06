const clp = new Intl.NumberFormat("es-CL", {
  style: "currency",
  currency: "CLP",
  maximumFractionDigits: 0,
});

export function formatCLP(value: number) {
  return clp.format(value).replace(/\s/g, " ");
}

export function formatNumber(value: number) {
  return new Intl.NumberFormat("es-CL").format(value);
}

export function shippingForSubtotal(
  subtotal: number,
  threshold: number,
  standardPrice: number,
) {
  return subtotal >= threshold || subtotal === 0 ? 0 : standardPrice;
}
