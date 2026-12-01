"use client";

import React from "react";
import { localizedName, translate } from "@/lib/i18n";
import { formatMoney } from "@/lib/pricing";
import { useAppStore, type ProductDTO, type StoreDTO } from "@/store/useAppStore";
import { EmptyState } from "./EmptyState";
import { SvgIcon } from "./Icons";

interface ProductGridProps {
  products: ProductDTO[];
  storeMap: Map<string, StoreDTO>;
}

export function ProductGrid({ products, storeMap }: ProductGridProps) {
  const lang = useAppStore((s) => s.lang);
  const cart = useAppStore((s) => s.cart);
  const selectedStore = useAppStore((s) => s.store);
  const q = useAppStore((s) => s.q);
  const addItem = useAppStore((s) => s.addItem);
  const decItem = useAppStore((s) => s.decItem);
  const toggleStore = useAppStore((s) => s.toggleStore);
  const resetFilters = useAppStore((s) => s.resetFilters);

  const trimmedQuery = q.trim();
  const isStoreEmptyOnly =
    products.length === 0 && Boolean(selectedStore) && !trimmedQuery;

  return (
    <div className="sec">
      <h2>{translate(lang, "items")}</h2>
      {products.length > 0 ? (
        <div className="prods">
          {products.map((p) => {
            const st = storeMap.get(p.storeId);
            const catId = st?.categoryId ?? "food";
            const qty = cart[p.id] || 0;

            return (
              <article
                key={p.id}
                className="prod"
                style={{ "--h": `var(--h-${catId})` } as React.CSSProperties}
              >
                <div className="tile">
                  <SvgIcon name={catId} size={44} />
                </div>
                <div className="bd">
                  <span className="nm">{localizedName(p, lang)}</span>
                  <span className="st">{st ? localizedName(st, lang) : ""}</span>
                  <div className="ft">
                    <span className="price num">
                      {formatMoney(p.price, lang)}
                    </span>
                    {qty === 0 ? (
                      <button
                        type="button"
                        className="btn sm pri"
                        onClick={() => addItem(p.id)}
                      >
                        {translate(lang, "add")}
                      </button>
                    ) : (
                      <span className="step">
                        <button
                          type="button"
                          onClick={() => decItem(p.id)}
                          aria-label="−"
                        >
                          −
                        </button>
                        <span className="num">{qty}</span>
                        <button
                          type="button"
                          onClick={() => addItem(p.id)}
                          aria-label="+"
                        >
                          +
                        </button>
                      </span>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : isStoreEmptyOnly ? (
        <EmptyState
          icon="grocery"
          title={translate(lang, "storeEmptyTitle")}
          description={translate(lang, "storeEmptyGuidance")}
          actionLabel={translate(lang, "browseAllStores")}
          onAction={() => selectedStore && toggleStore(selectedStore)}
        />
      ) : (
        <EmptyState
          icon="search"
          title={translate(lang, "noMatchTitle")}
          description={
            trimmedQuery
              ? translate(lang, "noMatchQuery", { query: trimmedQuery })
              : translate(lang, "noMatchFilter")
          }
          actionLabel={translate(lang, "clear")}
          onAction={resetFilters}
        />
      )}
    </div>
  );
}
