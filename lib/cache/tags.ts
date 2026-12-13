export const STORE_TAGS = {
  products: "products",
  categories: "categories",
  blogs: "blogs",
} as const;

export type StoreTag = (typeof STORE_TAGS)[keyof typeof STORE_TAGS];
