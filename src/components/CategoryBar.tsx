"use client";

import React from "react";
import { localizedName, translate } from "@/lib/i18n";
import { useAppStore } from "@/store/useAppStore";
import { SvgIcon } from "./Icons";

export function CategoryBar() {
  const lang = useAppStore((s) => s.lang);
  const categories = useAppStore((s) => s.categories);
  const cat = useAppStore((s) => s.cat);
  const store = useAppStore((s) => s.store);
  const q = useAppStore((s) => s.q);
  const setCat = useAppStore((s) => s.setCat);
  const resetFilters = useAppStore((s) => s.resetFilters);

  const isFiltered = cat !== "all" || Boolean(store) || q.trim().length > 0;

  return (
    <div className="sec">
      <h2>
        {translate(lang, "categories")}
        {isFiltered ? (
          <button type="button" className="clr" onClick={resetFilters}>
            {translate(lang, "clear")}
          </button>
        ) : null}
      </h2>
      <div className="cats">
        <button
          type="button"
          className="cat all"
          aria-pressed={cat === "all"}
          onClick={() => setCat("all")}
        >
          <span className="ic">
            <SvgIcon name="all" size={22} />
          </span>
          {translate(lang, "allCats")}
        </button>
        {categories.map((c) => (
          <button
            key={c.id}
            type="button"
            className="cat"
            style={{ "--h": `var(--h-${c.id})` } as React.CSSProperties}
            aria-pressed={cat === c.id}
            onClick={() => setCat(c.id)}
          >
            <span className="ic">
              <SvgIcon name={c.id} size={22} />
            </span>
            {localizedName(c, lang)}
          </button>
        ))}
      </div>
    </div>
  );
}
