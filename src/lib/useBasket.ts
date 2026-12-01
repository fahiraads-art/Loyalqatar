"use client";

import { useMemo } from "react";
import { calculateStoreOrderPricing, type BasketTotals, type StoreBasketGroup } from "@/lib/pricing";
import { useAppStore } from "@/store/useAppStore";

export function useBasket(): {
  totals: BasketTotals;
  cartCount: number;
  currentZoneFee: number;
} {
  const cart = useAppStore((s) => s.cart);
  const promo = useAppStore((s) => s.promo);
  const zoneId = useAppStore((s) => s.zone);
  const zones = useAppStore((s) => s.zones);
  const products = useAppStore((s) => s.products);
  const settings = useAppStore((s) => s.settings);

  return useMemo(() => {
    const productMap = new Map(products.map((p) => [p.id, p]));
    const currentZone = zones.find((z) => z.id === zoneId) ?? zones[0];
    const currentZoneFee = currentZone?.fee ?? 7;

    const byStore = new Map<string, { pid: string; q: number; unitPrice: number }[]>();
    let count = 0;

    for (const [pid, qty] of Object.entries(cart)) {
      const prod = productMap.get(pid);
      if (!prod || qty <= 0) continue;
      count += qty;
      const list = byStore.get(prod.storeId) ?? [];
      list.push({ pid, q: qty, unitPrice: prod.price });
      byStore.set(prod.storeId, list);
    }

    const gs: StoreBasketGroup[] = Array.from(byStore.entries()).map(
      ([storeId, lineItems]) => {
        const pr = calculateStoreOrderPricing(
          lineItems.map((i) => ({
            productId: i.pid,
            unitPrice: i.unitPrice,
            quantity: i.q,
          })),
          currentZoneFee,
          settings.freeOver,
          settings.svcFee,
          promo
        );
        return {
          storeId,
          items: lineItems.map((i) => ({ pid: i.pid, q: i.q })),
          pr,
        };
      }
    );

    const totals: BasketTotals = {
      gs,
      sub: gs.reduce((acc, g) => acc + g.pr.sub, 0),
      fee: gs.reduce((acc, g) => acc + g.pr.fee, 0),
      svc: gs.reduce((acc, g) => acc + g.pr.svc, 0),
      disc: gs.reduce((acc, g) => acc + g.pr.disc, 0),
      total: gs.reduce((acc, g) => acc + g.pr.total, 0),
    };

    return { totals, cartCount: count, currentZoneFee };
  }, [cart, promo, zoneId, zones, products, settings]);
}
