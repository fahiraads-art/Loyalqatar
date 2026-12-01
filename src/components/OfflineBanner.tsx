"use client";

import React, { useEffect, useState } from "react";
import { translate } from "@/lib/i18n";
import { useAppStore } from "@/store/useAppStore";
import { SvgIcon } from "./Icons";

export function OfflineBanner() {
  const lang = useAppStore((s) => s.lang);
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    const sync = () => setOffline(typeof navigator !== "undefined" && !navigator.onLine);
    sync();
    window.addEventListener("offline", sync);
    window.addEventListener("online", sync);
    return () => {
      window.removeEventListener("offline", sync);
      window.removeEventListener("online", sync);
    };
  }, []);

  if (!offline) return null;

  return (
    <div className="offline-bar" role="alert" aria-live="assertive">
      <div className="wrap">
        <SvgIcon name="wifiOff" size={16} />
        <span>{translate(lang, "offlineMsg")}</span>
      </div>
    </div>
  );
}
