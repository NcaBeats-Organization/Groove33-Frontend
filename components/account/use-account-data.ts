"use client";

import { useEffect, useState } from "react";

import { accountApi } from "@/lib/api/account";
import { ordersApi } from "@/lib/api/orders";
import type { Address, Order, Region } from "@/lib/api/types";

export function useAccountData(userId: number) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [regions, setRegions] = useState<Region[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;

    void Promise.all([
      ordersApi.mine(0, 20),
      accountApi.addresses(),
      accountApi.regions(),
    ])
      .then(([ordersPage, addressesData, regionsData]) => {
        if (!active) return;
        setOrders(ordersPage.content);
        setAddresses(addressesData);
        setRegions(regionsData);
      })
      .catch(() => undefined)
      .finally(() => {
        if (active) setLoaded(true);
      });

    return () => {
      active = false;
    };
  }, [reloadKey, userId]);

  return {
    orders,
    addresses,
    regions,
    loaded,
    reload: () => setReloadKey((value) => value + 1),
  };
}
