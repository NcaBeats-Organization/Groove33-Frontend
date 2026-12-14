"use client";

import { useEffect, useState } from "react";

import { accountApi } from "@/lib/api/account";
import type { Comuna } from "@/lib/api/types";

interface ComunasState {
  regionId: number;
  items: Comuna[];
}

export function useComunas(regionId: number) {
  const [state, setState] = useState<ComunasState>({
    regionId: 0,
    items: [],
  });

  useEffect(() => {
    if (!regionId) return;
    let active = true;

    void accountApi
      .comunas(regionId)
      .then((items) => {
        if (active) setState({ regionId, items });
      })
      .catch(() => {
        if (active) setState({ regionId, items: [] });
      });

    return () => {
      active = false;
    };
  }, [regionId]);

  return state.regionId === regionId ? state.items : [];
}
