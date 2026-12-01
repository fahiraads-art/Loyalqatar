"use client";

import Link from "next/link";
import React from "react";
import { SvgIcon } from "@/components/Icons";
import { translate } from "@/lib/i18n";
import { useAppStore } from "@/store/useAppStore";

export default function RouteError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const lang = useAppStore((s) => s.lang);

  return (
    <div className="wrap" style={{ paddingBlock: 40 }}>
      <div className="err-card">
        <div className="empty-ic">
          <SvgIcon name="alert" size={24} />
        </div>
        <h1 className="empty-t">{translate(lang, "errorTitle")}</h1>
        <p className="empty-d">{translate(lang, "errorDesc")}</p>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center" }}>
          <button type="button" className="btn pri" onClick={reset}>
            {translate(lang, "tryAgain")}
          </button>
          <Link className="btn" href="/">
            {translate(lang, "back")}
          </Link>
        </div>
      </div>
    </div>
  );
}
