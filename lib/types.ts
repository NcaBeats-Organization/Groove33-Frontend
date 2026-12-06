export type Condition = "M" | "NM" | "VG+" | "VG";

export type Genre =
  | "Jazz"
  | "Rock"
  | "Soul & Funk"
  | "Electrónica"
  | "Hip-hop"
  | "Latinoamérica";

export type Format = 'LP 12"' | '7"' | "Doble LP" | "Box Set";

export type ArticleCategory = "Entrevistas" | "Reseñas" | "Guías" | "Cultura";

export interface Track {
  side: "A" | "B" | "C" | "D" | "E" | "F";
  position?: number;
  title: string;
  duration: string;
}

export interface Product {
  id: string;
  sku?: string;
  slug: string;
  title: string;
  artist: string;
  price: number;
  originalPrice?: number;
  salePrice?: number;
  discountPercent?: number;
  genre: Genre;
  categorySlug?: string;
  condition: Condition;
  format: Format;
  weight: string;
  rpm: "33⅓ RPM" | "45 RPM";
  year: number;
  label: string;
  country: string;
  coverColor: string;
  coverTextColor: string;
  imageUrl?: string;
  used: boolean;
  featured?: boolean;
  stock: number;
  description: string;
  tracklist?: Track[];
}

export interface Article {
  slug: string;
  title: string;
  excerpt: string;
  category: ArticleCategory;
  date: string;
  author: string;
  readTime: number;
  coverColor: string;
  coverTextColor: string;
  quote: string;
  content: string[];
  relatedProductId?: string;
}

export interface SessionUser {
  sub: string;
  id: number;
  name: string;
  email: string;
  firstName?: string;
  lastName?: string;
  run?: string;
  picture?: string;
  provider?: "google" | "email";
  role: "CLIENTE" | "VENDEDOR" | "ADMIN";
  profileCompleted: boolean;
  newsletterOptIn: boolean;
  priceAlertsOptIn: boolean;
  walletBalance: number;
  createdAt?: string;
}

export interface CartItem {
  productId: string;
  quantity: number;
}

export interface ShippingOption {
  id: string;
  label: string;
  detail: string;
  price: number;
}

export interface PaymentOption {
  id: string;
  label: string;
  detail: string;
}
