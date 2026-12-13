"use server";

import { updateTag } from "next/cache";

import type { StoreTag } from "@/lib/cache/tags";

// Solo invalida datos públicos. No se valida sesión porque las cookies del
// backend viven en otro dominio; Next ya valida el origen de las Server Actions.
export async function invalidateStoreTags(tags: StoreTag[]) {
  for (const tag of new Set(tags)) {
    updateTag(tag);
  }
}
