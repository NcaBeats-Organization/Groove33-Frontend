"use client";

import { useEffect, useState } from "react";

import { accountApi } from "@/lib/api/account";
import type { Region } from "@/lib/api/types";

export function useRegions(enabled = true) {
  const [regions, setRegions] = useState<Region[]>([]);

  useEffect(() => {
    if (!enabled || regions.length > 0) return;
    let active = true;

    void accountApi
      .regions()
      .then((items) => {
        if (active) setRegions(items);
      })
      .catch(() => {
        if (active) setRegions([]);
      });

    return () => {
      active = false;
    };
  }, [enabled, regions.length]);

  return regions;
}
