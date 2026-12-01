"use client";

import React, { useMemo } from "react";
import { localizedName, translate } from "@/lib/i18n";
import { useBasket } from "@/lib/useBasket";
import { useAppStore } from "@/store/useAppStore";
import { CategoryBar } from "./CategoryBar";
import { ErrorCard } from "./ErrorCard";
import { Hero } from "./Hero";
import { ProductGrid } from "./ProductGrid";
import { ShopSkeleton } from "./Skeletons";
import { StoreGrid } from "./StoreGrid";

export function ShopView({ onRetryCatalog }: { onRetryCatalog?: () => void }) {
  const lang = useAppStore((s) => s.lang);
  const cat = useAppStore((s) => s.cat);
  const selectedStore = useAppStore((s) => s.store);
  const q = useAppStore((s) => s.q);
  const stores = useAppStore((s) => s.stores);
  const products = useAppStore((s) => s.products);
  const catalogLoaded = useAppStore((s) => s.catalogLoaded);
  const catalogLoading = useAppStore((s) => s.catalogLoading);
  const catalogError = useAppStore((s) => s.catalogError);
  const { currentZoneFee } = useBasket();

  const storeMap = useMemo(() => new Map(stores.map((s) => [s.id, s])), [stores]);

  const filteredStores = useMemo(() => {
    const query = q.trim().toLowerCase();
    return stores.filter(
      (s) =>
        (cat === "all" || s.categoryId === cat) &&
        (!query ||
          localizedName(s, lang).toLowerCase().includes(query) ||
          s.en.toLowerCase().includes(query) ||
          s.ar.toLowerCase().includes(query))
    );
  }, [stores, cat, q, lang]);

  const filteredProducts = useMemo(() => {
    const query = q.trim().toLowerCase();
    return products.filter((p) => {
      const st = storeMap.get(p.storeId);
      if (!st) return false;
      return (
        (cat === "all" || st.categoryId === cat) &&
        (!selectedStore || p.storeId === selectedStore) &&
        (!query ||
          localizedName(p, lang).toLowerCase().includes(query) ||
          p.en.toLowerCase().includes(query) ||
          p.ar.toLowerCase().includes(query) ||
          localizedName(st, lang).toLowerCase().includes(query) ||
          st.en.toLowerCase().includes(query))
      );
    });
  }, [products, storeMap, cat, selectedStore, q, lang]);

  if (catalogLoading && !catalogLoaded) {
    return <ShopSkeleton />;
  }

  if (catalogError && !catalogLoaded) {
    return (
      <div className="wrap" style={{ paddingBlock: 32 }}>
        <ErrorCard
          title={translate(lang, "errorTitle")}
          message={catalogError}
          retryLabel={translate(lang, "retry")}
          onRetry={() => onRetryCatalog?.()}
        />
      </div>
    );
  }

  return (
    <div className="wrap">
      <Hero />
      <CategoryBar />
      <StoreGrid stores={filteredStores} deliveryFee={currentZoneFee} />
      <ProductGrid products={filteredProducts} storeMap={storeMap} />
    </div>
  );
}
