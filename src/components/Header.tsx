"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import React from "react";
import { localizedName, translate } from "@/lib/i18n";
import { useBasket } from "@/lib/useBasket";
import { useAppStore } from "@/store/useAppStore";
import { SvgIcon } from "./Icons";

export function Header() {
  const pathname = usePathname();
  const lang = useAppStore((s) => s.lang);
  const zone = useAppStore((s) => s.zone);
  const zones = useAppStore((s) => s.zones);
  const setZone = useAppStore((s) => s.setZone);
  const toggleLang = useAppStore((s) => s.toggleLang);
  const setDrawerOpen = useAppStore((s) => s.setDrawerOpen);
  const { cartCount } = useBasket();

  const t = (k: Parameters<typeof translate>[1]) => translate(lang, k);

  return (
    <header className="top">
      <div className="wrap row">
        <Link className="logo" href="/" aria-label="Loyal General Trading home">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/logo.jpg"
            width={912}
            height={316}
            alt="Loyal General Trading"
          />
        </Link>

        <label className="pill-sel">
          <span>{t("deliverTo")}</span>
          <select
            id="zoneSel"
            aria-label={t("deliverTo")}
            value={zone}
            onChange={(e) => setZone(e.target.value)}
            disabled={zones.length === 0}
          >
            {zones.length === 0 ? (
              <option value={zone}>West Bay</option>
            ) : (
              zones.map((z) => (
                <option key={z.id} value={z.id}>
                  {localizedName(z, lang)}
                </option>
              ))
            )}
          </select>
        </label>

        <div className="sp" />

        <button
          type="button"
          className="btn"
          id="langBtn"
          onClick={toggleLang}
          aria-label="Language"
        >
          {lang === "ar" ? "English" : "العربية"}
        </button>

        <button
          type="button"
          className="btn pri"
          id="cartBtn"
          onClick={() => setDrawerOpen(true)}
        >
          <SvgIcon name="grocery" size={18} />
          <span>{t("basket")}</span>
          <span className="badge num" id="cartN">
            {cartCount}
          </span>
        </button>

        <nav className="tabs" aria-label="Main">
          <Link
            href="/"
            aria-current={pathname === "/" ? "page" : undefined}
          >
            {t("navShop")}
          </Link>
          <Link
            href="/track"
            aria-current={pathname === "/track" ? "page" : undefined}
          >
            {t("navTrack")}
          </Link>
          <Link
            href="/desk"
            aria-current={pathname === "/desk" ? "page" : undefined}
          >
            {t("navDesk")}
          </Link>
        </nav>
      </div>
    </header>
  );
}
