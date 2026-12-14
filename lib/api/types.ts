export type Role = "CLIENTE" | "VENDEDOR" | "ADMIN";
export type OrderStatus =
  | "PENDING_PAYMENT"
  | "PAID"
  | "PREPARING"
  | "SHIPPED"
  | "IN_TRANSIT"
  | "DELIVERED"
  | "PAYMENT_FAILED"
  | "CANCELLED"
  | "REFUNDED";
export type PaymentStatus =
  | "PENDING"
  | "SUCCEEDED"
  | "FAILED"
  | "CANCELLED"
  | "REFUNDED";
export interface ApiUser {
  id: number;
  email: string;
  role: Role;
  firstName: string | null;
  lastName: string | null;
  name: string;
  run: string | null;
  picture: string | null;
  birthDate: string | null;
  authProvider: "LOCAL" | "GOOGLE";
  profileCompleted: boolean;
  createdAt: string;
}

export interface PageResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
}

export interface Category {
  id: number;
  slug: string;
  name: string;
  color: string;
  imageUrl: string | null;
  position: number;
  productCount: number;
}

export interface Track {
  side: string;
  position: number;
  title: string;
  duration: string;
}

export interface ProductSummary {
  id: number;
  sku: string;
  slug: string;
  title: string;
  artist: string;
  price: number;
  salePrice: number | null;
  finalPrice: number;
  discountPercent: number;
  categoryId: number;
  categoryName: string;
  categorySlug: string;
  condition: string;
  format: string;
  weight: string | null;
  rpm: string | null;
  releaseYear: number | null;
  label: string | null;
  country: string | null;
  coverColor: string;
  coverTextColor: string;
  imageUrl: string | null;
  used: boolean;
  stock: number;
  sellerId: number | null;
  sellerName: string | null;
}

export interface ProductDetail extends ProductSummary {
  description: string | null;
  active: boolean;
  tracks: Track[];
}

export interface CartItem {
  id: number;
  productId: number;
  slug: string;
  title: string;
  artist: string;
  condition: string;
  sellerName: string | null;
  coverColor: string;
  coverTextColor: string;
  imageUrl: string | null;
  price: number;
  finalPrice: number;
  quantity: number;
  stock: number;
  subtotal: number;
}

export interface Cart {
  items: CartItem[];
  totalItems: number;
  subtotal: number;
}

export interface OrderItem {
  productId: number;
  slug: string;
  sku: string;
  title: string;
  artist: string;
  condition: string;
  sellerName: string | null;
  imageUrl: string | null;
  unitPrice: number;
  quantity: number;
  subtotal: number;
}

export interface Order {
  id: number;
  userId: number;
  customerEmail: string;
  orderNumber: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  trackingCode: string | null;
  estimatedDeliveryAt: string | null;
  statusChangedAt: string;
  subtotal: number;
  shippingCost: number;
  total: number;
  shippingRecipient: string;
  shippingPhone: string | null;
  shippingAddress: string;
  shippingCity: string;
  shippingRegion: string | null;
  shippingComuna: string | null;
  notes: string | null;
  createdAt: string;
  items: OrderItem[];
  statusHistory: OrderStatusEvent[];
  paymentRedirectUrl: string | null;
}

export type AdminOrder = Omit<Order, "paymentRedirectUrl">;

export interface VendorOrderItem {
  productId: number;
  slug: string;
  sku: string;
  title: string;
  artist: string;
  condition: string;
  imageUrl: string | null;
  unitPrice: number;
  quantity: number;
  subtotal: number;
}

export interface VendorOrder {
  orderNumber: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  createdAt: string;
  statusChangedAt: string;
  vendorSubtotal: number;
  vendorUnits: number;
  items: VendorOrderItem[];
  statusHistory: OrderStatusEvent[];
}

export interface OrderStatusEvent {
  status: OrderStatus;
  note: string | null;
  occurredAt: string;
}

export interface ShippingQuote {
  method: string;
  cost: number;
  freeShippingThreshold: number;
  missingForFree: number;
  estimatedMinDays: number;
  estimatedMaxDays: number;
}

export interface PaymentStart {
  orderId: number;
  orderNumber: string;
  paymentStatus: PaymentStatus;
  redirectUrl: string | null;
}

export interface Region {
  id: number;
  name: string;
  code: string | null;
}

export interface Comuna {
  id: number;
  regionId: number;
  name: string;
}

export interface Address {
  id: number;
  label: string | null;
  recipient: string | null;
  phone: string | null;
  street: string;
  regionId: number;
  regionName: string;
  comunaId: number;
  comunaName: string;
  isDefault: boolean;
}

export interface BlogSummary {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  publishedAt: string | null;
  coverColor: string;
  coverTextColor: string;
  imageUrl: string | null;
}

export interface Blog extends BlogSummary {
  content: string;
}

export interface DashboardRevenuePoint {
  date: string;
  revenue: number;
  orders: number;
}

export interface DashboardTopProduct {
  productId: number;
  title: string;
  artist: string;
  quantity: number;
  revenue: number;
}

interface DashboardBase {
  revenue: number;
  orders: number;
  averageOrder: number;
  customers: number;
  lowStock: number;
  criticalStockThreshold: number;
  revenueSeries: DashboardRevenuePoint[];
  topProducts: DashboardTopProduct[];
}

export interface Dashboard extends DashboardBase {
  recentOrders: AdminOrder[];
}

export interface VendorDashboard extends DashboardBase {
  recentOrders: VendorOrder[];
}

export interface AdminUser {
  id: number;
  email: string;
  role: Role;
  active: boolean;
  run: string | null;
  firstName: string | null;
  lastName: string | null;
  companyName: string | null;
  phone: string | null;
  birthDate: string | null;
  address: string | null;
  regionId: number | null;
  regionName: string | null;
  comunaId: number | null;
  comunaName: string | null;
  profileCompleted: boolean;
  createdAt: string;
}
