"use client";

import Link from "next/link";
import React from "react";
import { SvgIcon } from "@/components/Icons";
import { translate } from "@/lib/i18n";
import { useAppStore } from "@/store/useAppStore";

export default function NotFoundPage() {
  const lang = useAppStore((s) => s.lang);

  return (
    <div className="wrap" style={{ paddingBlock: 40 }}>
      <div className="empty">
        <div className="empty-ic">
          <SvgIcon name="search" size={24} />
        </div>
        <h1 className="empty-t">404 — {translate(lang, "notFoundTitle")}</h1>
        <p className="empty-d">{translate(lang, "notFoundDesc")}</p>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center" }}>
          <Link className="btn pri" href="/">
            {translate(lang, "navShop")}
          </Link>
          <Link className="btn" href="/track">
            {translate(lang, "navTrack")}
          </Link>
        </div>
      </div>
    </div>
  );
}
