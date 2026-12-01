"use client";

import React, { useEffect } from "react";
import { useAppStore } from "@/store/useAppStore";

export function Toast() {
  const toast = useAppStore((s) => s.toast);
  const clearToast = useAppStore((s) => s.clearToast);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => {
      clearToast();
    }, 3000);
    return () => clearTimeout(timer);
  }, [toast, clearToast]);

  return (
    <div
      id="toast"
      className={`toast${toast ? " on" : ""}${toast?.tone === "error" ? " err" : ""}`}
      role="status"
      aria-live="polite"
    >
      {toast?.text ?? ""}
    </div>
  );
}
