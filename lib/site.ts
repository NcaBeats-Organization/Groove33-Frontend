import type { PaymentOption, ShippingOption } from "./types";

export const site = {
  name: "Groove33",
  city: "Santiago",
  country: "Chile",
  address: "Av. Providencia 1234, Local 3",
  addressFull: "Av. Providencia 1234, Local 3, Providencia, Santiago",
  email: "hola@groove33.cl",
  instagram: "@groove33.cl",
  instagramUrl: "https://instagram.com/groove33.cl",
  schedule: "Martes a sábado · 11:00 a 19:00",
  mapsUrl:
    "https://www.google.com/maps/search/?api=1&query=Av.+Providencia+1234,+Santiago,+Chile",
  shippingLabel: "Envíos a todo Chile",
  seasonLabel: "Catálogo Nº 01 — Temporada 2026",
  responseTime: "menos de 24 horas hábiles",
  freeShippingThreshold: 60000,
  standardShipping: 4990,
};

export const navLinks = [
  { href: "/", label: "Inicio" },
  { href: "/catalogo", label: "Catálogo" },
  { href: "/categorias", label: "Categorías" },
  { href: "/nosotros", label: "Nosotros" },
  { href: "/blogs", label: "Blogs" },
  { href: "/contacto", label: "Contacto" },
];

export const shippingOptions: ShippingOption[] = [
  {
    id: "domicilio",
    label: "Despacho a domicilio",
    detail: "2 a 4 días hábiles en Región Metropolitana",
    price: site.standardShipping,
  },
  {
    id: "retiro",
    label: "Retiro en tienda",
    detail: site.addressFull,
    price: 0,
  },
];

export const paymentOptions: PaymentOption[] = [
  {
    id: "webpay",
    label: "Webpay / Tarjeta",
    detail: "Débito y crédito, hasta 3 cuotas sin interés",
  },
  {
    id: "transferencia",
    label: "Transferencia bancaria",
    detail: "Te enviamos los datos al confirmar el pedido",
  },
];

export const regions = [
  "Región Metropolitana",
  "Valparaíso",
  "Biobío",
  "La Araucanía",
  "Los Lagos",
  "Antofagasta",
  "Coquimbo",
  "O'Higgins",
  "Maule",
  "Ñuble",
  "Tarapacá",
  "Atacama",
  "Aysén",
  "Magallanes",
  "Arica y Parinacota",
  "Los Ríos",
];
