import type {
  ApiUser,
  Category,
  Order,
  OrderItem,
  PageResponse,
  ProductSummary,
  VendorOrder,
  VendorOrderItem,
} from "@/lib/api/types";

let nextProductId = 1;

export function makeApiUser(overrides: Partial<ApiUser> = {}): ApiUser {
  return {
    id: overrides.id ?? 7,
    email: overrides.email ?? "cliente@gmail.com",
    role: overrides.role ?? "CLIENTE",
    firstName: overrides.firstName ?? "Nico",
    lastName: overrides.lastName ?? "Pérez",
    name: overrides.name ?? "Nico Pérez",
    run: overrides.run ?? "12345678-9",
    picture: overrides.picture ?? null,
    birthDate: overrides.birthDate ?? "1990-01-01",
    authProvider: overrides.authProvider ?? "LOCAL",
    profileCompleted: overrides.profileCompleted ?? true,
    createdAt: overrides.createdAt ?? "2026-01-01T00:00:00Z",
  };
}

export function makeProduct(overrides: Partial<ProductSummary> = {}): ProductSummary {
  const title = overrides.title ?? "Producto de prueba";
  const price = overrides.price ?? 10000;
  const id = overrides.id ?? nextProductId++;

  return {
    id,
    sku: overrides.sku ?? `G33-${String(id).padStart(3, "0")}`,
    slug: overrides.slug ?? title.toLowerCase().replace(/\s+/g, "-"),
    title,
    artist: overrides.artist ?? "Artista de prueba",
    price,
    salePrice: overrides.salePrice ?? null,
    finalPrice: overrides.finalPrice ?? price,
    discountPercent: overrides.discountPercent ?? 0,
    categoryId: overrides.categoryId ?? 1,
    categoryName: overrides.categoryName ?? "Jazz",
    categorySlug: overrides.categorySlug ?? "jazz",
    condition: overrides.condition ?? "M",
    format: overrides.format ?? 'LP 12"',
    weight: overrides.weight ?? "180 g",
    rpm: overrides.rpm ?? "33⅓ RPM",
    releaseYear: overrides.releaseYear ?? 2020,
    label: overrides.label ?? "Sello de prueba",
    country: overrides.country ?? "Chile",
    coverColor: overrides.coverColor ?? "#111111",
    coverTextColor: overrides.coverTextColor ?? "#EFEAE0",
    imageUrl: overrides.imageUrl ?? null,
    used: overrides.used ?? false,
    stock: overrides.stock ?? 5,
    sellerId: overrides.sellerId ?? 1,
    sellerName: overrides.sellerName ?? "Surco Records",
  };
}

export function makeCategory(overrides: Partial<Category> = {}): Category {
  return {
    id: overrides.id ?? 1,
    slug: overrides.slug ?? "jazz",
    name: overrides.name ?? "Jazz",
    color: overrides.color ?? "#111111",
    imageUrl: overrides.imageUrl ?? null,
    position: overrides.position ?? 1,
    productCount: overrides.productCount ?? 3,
  };
}

export function makePage<T>(
  content: T[],
  options: {
    page?: number;
    size?: number;
    totalElements?: number;
    totalPages?: number;
    first?: boolean;
    last?: boolean;
  } = {},
): PageResponse<T> {
  return {
    content,
    page: options.page ?? 0,
    size: options.size ?? 48,
    totalElements: options.totalElements ?? content.length,
    totalPages: options.totalPages ?? 1,
    first: options.first ?? true,
    last: options.last ?? true,
  };
}

const orderItems: OrderItem[] = [
  {
    productId: 1,
    slug: "kind-of-blue",
    sku: "G33-001",
    title: "Kind of Blue",
    artist: "Miles Davis",
    condition: "M",
    sellerName: "Surco Records",
    imageUrl: null,
    unitPrice: 19990,
    quantity: 1,
    subtotal: 19990,
  },
  {
    productId: 2,
    slug: "discovery",
    sku: "G33-004",
    title: "Discovery",
    artist: "Daft Punk",
    condition: "M",
    sellerName: "Frecuencia Austral",
    imageUrl: null,
    unitPrice: 32990,
    quantity: 1,
    subtotal: 32990,
  },
];

const statusHistory: Order["statusHistory"] = [
  {
    status: "PENDING_PAYMENT",
    note: "Pedido creado",
    occurredAt: "2026-12-12T01:00:00Z",
  },
  {
    status: "PAID",
    note: "Recibimos tu pago",
    occurredAt: "2026-12-12T01:10:00Z",
  },
  {
    status: "SHIPPED",
    note: "Salió de nuestra bodega",
    occurredAt: "2026-12-12T01:20:00Z",
  },
];

export function makeFullOrder(overrides: Partial<Order> = {}): Order {
  return {
    id: 10,
    userId: 5,
    customerEmail: "cliente@gmail.com",
    orderNumber: "G33-1042",
    status: "SHIPPED",
    paymentStatus: "SUCCEEDED",
    trackingCode: "G33-TRK-1042",
    estimatedDeliveryAt: "2026-12-15T00:00:00Z",
    statusChangedAt: "2026-12-12T01:20:00Z",
    subtotal: 52980,
    shippingCost: 0,
    total: 52980,
    shippingRecipient: "Nico Pérez",
    shippingPhone: "+56912345678",
    shippingAddress: "Av. Providencia 1234",
    shippingCity: "Santiago",
    shippingRegion: "Metropolitana de Santiago",
    shippingComuna: "Santiago",
    notes: "Dejar en conserjería",
    createdAt: "2026-12-12T01:00:00Z",
    items: orderItems,
    statusHistory,
    paymentRedirectUrl: null,
    ...overrides,
  };
}

const vendorItem: VendorOrderItem = {
  productId: 1,
  slug: "kind-of-blue",
  sku: "G33-001",
  title: "Kind of Blue",
  artist: "Miles Davis",
  condition: "M",
  imageUrl: null,
  unitPrice: 19990,
  quantity: 1,
  subtotal: 19990,
};

export function makeVendorScopedOrder(overrides: Partial<VendorOrder> = {}): VendorOrder {
  return {
    orderNumber: "G33-1042",
    status: "SHIPPED",
    paymentStatus: "SUCCEEDED",
    createdAt: "2026-12-12T01:00:00Z",
    statusChangedAt: "2026-12-12T01:20:00Z",
    vendorSubtotal: 19990,
    vendorUnits: 1,
    items: [vendorItem],
    statusHistory,
    ...overrides,
  };
}
