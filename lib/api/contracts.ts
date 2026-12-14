/* eslint-disable @typescript-eslint/no-unused-vars -- checks de tipos intencionales */
import type { SessionResponse } from "@/lib/api/auth";
import type { components } from "@/lib/api/schema";
import type {
  Address,
  AdminOrder,
  AdminUser,
  ApiUser,
  Blog,
  BlogSummary,
  Cart,
  CartItem,
  Category,
  Comuna,
  Dashboard,
  DashboardRevenuePoint,
  DashboardTopProduct,
  Order,
  OrderItem,
  OrderStatusEvent,
  PageResponse,
  PaymentStart,
  ProductDetail,
  ProductSummary,
  Region,
  ShippingQuote,
  VendorDashboard,
  VendorOrder,
  VendorOrderItem,
} from "@/lib/api/types";

type Schemas = components["schemas"];

type AssertSameKeys<Manual, Generated> =
  Exclude<keyof Manual, keyof Generated> extends never
    ? Exclude<keyof Generated, keyof Manual> extends never
      ? true
      : { missingInManual: Exclude<keyof Generated, keyof Manual> }
    : { missingInGenerated: Exclude<keyof Manual, keyof Generated> };

type ExpectTrue<T extends true> = T;

type WithoutNull<T> = Exclude<T, null>;
type AssertFieldTypes<Manual, Generated> = {
  [Key in keyof Manual]: WithoutNull<Manual[Key]> extends NonNullable<
    Generated[Key & keyof Generated]
  >
    ? true
    : {
        field: Key;
        manual: Manual[Key];
        generated: NonNullable<Generated[Key & keyof Generated]>;
      };
};
type ExpectAllTrue<T extends Record<string, unknown>> =
  T[keyof T] extends true ? true : T;

// Estos checks fallan en `pnpm build` si el backend renombra o elimina un campo
// que el frontend todavía usa, o si agrega un campo que el frontend no tipó.
type _ProductSummary = ExpectTrue<
  AssertSameKeys<ProductSummary, Schemas["ProductSummaryResponse"]>
>;
type _ProductDetail = ExpectTrue<
  AssertSameKeys<ProductDetail, Schemas["ProductResponse"]>
>;
type _Category = ExpectTrue<
  AssertSameKeys<Category, Schemas["CategoryResponse"]>
>;
type _Order = ExpectTrue<AssertSameKeys<Order, Schemas["OrderResponse"]>>;
type _AdminOrder = ExpectTrue<
  AssertSameKeys<AdminOrder, Schemas["AdminOrderResponse"]>
>;
type _OrderItem = ExpectTrue<
  AssertSameKeys<OrderItem, Schemas["OrderItemResponse"]>
>;
type _VendorOrder = ExpectTrue<
  AssertSameKeys<VendorOrder, Schemas["VendorOrderResponse"]>
>;
type _VendorOrderItem = ExpectTrue<
  AssertSameKeys<VendorOrderItem, Schemas["VendorOrderItemResponse"]>
>;
type _OrderStatusEvent = ExpectTrue<
  AssertSameKeys<OrderStatusEvent, Schemas["OrderStatusEventResponse"]>
>;
type _BlogSummary = ExpectTrue<
  AssertSameKeys<BlogSummary, Schemas["BlogSummaryResponse"]>
>;
type _Blog = ExpectTrue<AssertSameKeys<Blog, Schemas["BlogResponse"]>>;
type _AdminUser = ExpectTrue<
  AssertSameKeys<AdminUser, Schemas["AdminUserResponse"]>
>;
type _ApiUser = ExpectTrue<AssertSameKeys<ApiUser, Schemas["UserResponse"]>>;
type _Session = ExpectTrue<
  AssertSameKeys<SessionResponse, Schemas["SessionResponse"]>
>;
type _Region = ExpectTrue<AssertSameKeys<Region, Schemas["RegionResponse"]>>;
type _Comuna = ExpectTrue<AssertSameKeys<Comuna, Schemas["ComunaResponse"]>>;
type _Address = ExpectTrue<AssertSameKeys<Address, Schemas["AddressResponse"]>>;
type _Cart = ExpectTrue<AssertSameKeys<Cart, Schemas["CartResponse"]>>;
type _CartItem = ExpectTrue<
  AssertSameKeys<CartItem, Schemas["CartItemResponse"]>
>;
type _PageResponse = ExpectTrue<
  AssertSameKeys<PageResponse<unknown>, Schemas["PageResponseProductSummaryResponse"]>
>;
type _Dashboard = ExpectTrue<
  AssertSameKeys<Dashboard, Schemas["DashboardResponseAdminOrderResponse"]>
>;
type _VendorDashboard = ExpectTrue<
  AssertSameKeys<VendorDashboard, Schemas["DashboardResponseVendorOrderResponse"]>
>;
type _RevenuePoint = ExpectTrue<
  AssertSameKeys<DashboardRevenuePoint, Schemas["RevenuePoint"]>
>;
type _TopProduct = ExpectTrue<
  AssertSameKeys<DashboardTopProduct, Schemas["TopProduct"]>
>;
type _ShippingQuote = ExpectTrue<
  AssertSameKeys<ShippingQuote, Schemas["ShippingQuoteResponse"]>
>;
type _PaymentStart = ExpectTrue<
  AssertSameKeys<PaymentStart, Schemas["PaymentStartResponse"]>
>;

// Además de los nombres, validamos que los tipos sigan siendo compatibles.
type _ProductSummaryFields = ExpectAllTrue<
  AssertFieldTypes<ProductSummary, Schemas["ProductSummaryResponse"]>
>;
type _ProductDetailFields = ExpectAllTrue<
  AssertFieldTypes<ProductDetail, Schemas["ProductResponse"]>
>;
type _CategoryFields = ExpectAllTrue<
  AssertFieldTypes<Category, Schemas["CategoryResponse"]>
>;
type _OrderFields = ExpectAllTrue<
  AssertFieldTypes<Order, Schemas["OrderResponse"]>
>;
type _AdminOrderFields = ExpectAllTrue<
  AssertFieldTypes<AdminOrder, Schemas["AdminOrderResponse"]>
>;
type _OrderItemFields = ExpectAllTrue<
  AssertFieldTypes<OrderItem, Schemas["OrderItemResponse"]>
>;
type _VendorOrderFields = ExpectAllTrue<
  AssertFieldTypes<VendorOrder, Schemas["VendorOrderResponse"]>
>;
type _VendorOrderItemFields = ExpectAllTrue<
  AssertFieldTypes<VendorOrderItem, Schemas["VendorOrderItemResponse"]>
>;
type _OrderStatusEventFields = ExpectAllTrue<
  AssertFieldTypes<OrderStatusEvent, Schemas["OrderStatusEventResponse"]>
>;
type _BlogSummaryFields = ExpectAllTrue<
  AssertFieldTypes<BlogSummary, Schemas["BlogSummaryResponse"]>
>;
type _BlogFields = ExpectAllTrue<
  AssertFieldTypes<Blog, Schemas["BlogResponse"]>
>;
type _AdminUserFields = ExpectAllTrue<
  AssertFieldTypes<AdminUser, Schemas["AdminUserResponse"]>
>;
type _ApiUserFields = ExpectAllTrue<
  AssertFieldTypes<ApiUser, Schemas["UserResponse"]>
>;
type _SessionFields = ExpectAllTrue<
  AssertFieldTypes<SessionResponse, Schemas["SessionResponse"]>
>;
type _RegionFields = ExpectAllTrue<
  AssertFieldTypes<Region, Schemas["RegionResponse"]>
>;
type _ComunaFields = ExpectAllTrue<
  AssertFieldTypes<Comuna, Schemas["ComunaResponse"]>
>;
type _AddressFields = ExpectAllTrue<
  AssertFieldTypes<Address, Schemas["AddressResponse"]>
>;
type _CartFields = ExpectAllTrue<
  AssertFieldTypes<Cart, Schemas["CartResponse"]>
>;
type _CartItemFields = ExpectAllTrue<
  AssertFieldTypes<CartItem, Schemas["CartItemResponse"]>
>;
type _DashboardFields = ExpectAllTrue<
  AssertFieldTypes<Dashboard, Schemas["DashboardResponseAdminOrderResponse"]>
>;
type _VendorDashboardFields = ExpectAllTrue<
  AssertFieldTypes<
    VendorDashboard,
    Schemas["DashboardResponseVendorOrderResponse"]
  >
>;
type _RevenuePointFields = ExpectAllTrue<
  AssertFieldTypes<DashboardRevenuePoint, Schemas["RevenuePoint"]>
>;
type _TopProductFields = ExpectAllTrue<
  AssertFieldTypes<DashboardTopProduct, Schemas["TopProduct"]>
>;
type _ShippingQuoteFields = ExpectAllTrue<
  AssertFieldTypes<ShippingQuote, Schemas["ShippingQuoteResponse"]>
>;
type _PaymentStartFields = ExpectAllTrue<
  AssertFieldTypes<PaymentStart, Schemas["PaymentStartResponse"]>
>;
