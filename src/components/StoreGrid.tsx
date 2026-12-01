"use client";

import React from "react";
import { localizedName, translate } from "@/lib/i18n";
import { formatMoney } from "@/lib/pricing";
import { useAppStore, type StoreDTO } from "@/store/useAppStore";
import { EmptyState } from "./EmptyState";
import { SvgIcon } from "./Icons";

interface StoreGridProps {
  stores: StoreDTO[];
  deliveryFee: number;
}

export function StoreGrid({ stores, deliveryFee }: StoreGridProps) {
  const lang = useAppStore((s) => s.lang);
  const selectedStore = useAppStore((s) => s.store);
  const q = useAppStore((s) => s.q);
  const toggleStore = useAppStore((s) => s.toggleStore);
  const resetFilters = useAppStore((s) => s.resetFilters);

  const trimmedQuery = q.trim();

  return (
    <div className="sec">
      <h2>{translate(lang, "stores")}</h2>
      {stores.length > 0 ? (
        <div className="stores">
          {stores.map((s) => (
            <button
              key={s.id}
              type="button"
              className="store"
              style={{ "--h": `var(--h-${s.categoryId})` } as React.CSSProperties}
              aria-pressed={selectedStore === s.id}
              onClick={() => toggleStore(s.id)}
            >
              <span className="av">
                <SvgIcon name={s.categoryId} size={24} />
              </span>
              <span>
                <b>{localizedName(s, lang)}</b>
                <small className="num">
                  ★ {s.rating.toFixed(1)} · {s.eta} {translate(lang, "min")} ·{" "}
                  {formatMoney(deliveryFee, lang)} {translate(lang, "delFee")}
                </small>
              </span>
            </button>
          ))}
        </div>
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
