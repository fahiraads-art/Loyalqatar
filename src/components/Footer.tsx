"use client";

import React from "react";
import { translate } from "@/lib/i18n";
import { useAppStore } from "@/store/useAppStore";

export function Footer() {
  const lang = useAppStore((s) => s.lang);

  return (
    <footer className="foot">
      <div className="wrap">
        <span>© 2026 Loyal Trading · loyal.com.qa</span>
        <span>{translate(lang, "footNote")}</span>
      </div>
    </footer>
  );
}
