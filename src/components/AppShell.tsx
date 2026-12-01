"use client";

import React, { useCallback, useEffect } from "react";
import { ApiClientError, apiFetch } from "@/lib/api/client";
import type { PaymentFlags } from "@/lib/config";
import { translate } from "@/lib/i18n";
import {
  useAppStore,
  type CategoryDTO,
  type ProductDTO,
  type SettingsDTO,
  type StoreDTO,
  type ZoneDTO,
} from "@/store/useAppStore";
import { BasketDrawer } from "./BasketDrawer";
import { CheckoutPanel } from "./CheckoutPanel";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { OfflineBanner } from "./OfflineBanner";
import { Toast } from "./Toast";

interface CatalogResponse {
  categories: CategoryDTO[];
  zones: ZoneDTO[];
  stores: StoreDTO[];
  products: ProductDTO[];
  settings: SettingsDTO;
  paymentFlags: PaymentFlags;
}

export const CatalogRefreshContext = React.createContext<() => void>(() => {});

export function AppShell({
  initialFlags,
  children,
}: {
  initialFlags: PaymentFlags;
  children: React.ReactNode;
}) {
  const lang = useAppStore((s) => s.lang);
  const drawerOpen = useAppStore((s) => s.drawerOpen);
  const checkoutOpen = useAppStore((s) => s.checkoutOpen);
  const hydrateFromStorage = useAppStore((s) => s.hydrateFromStorage);
  const setPaymentFlags = useAppStore((s) => s.setPaymentFlags);
  const setCatalogData = useAppStore((s) => s.setCatalogData);
  const setCatalogLoading = useAppStore((s) => s.setCatalogLoading);
  const setCatalogError = useAppStore((s) => s.setCatalogError);
  const setDrawerOpen = useAppStore((s) => s.setDrawerOpen);
  const setCheckoutOpen = useAppStore((s) => s.setCheckoutOpen);

  useEffect(() => {
    hydrateFromStorage();
    setPaymentFlags(initialFlags);
  }, [hydrateFromStorage, setPaymentFlags, initialFlags]);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  }, [lang]);

  const loadCatalog = useCallback(async () => {
    setCatalogLoading(true);
    setCatalogError(null);
    try {
      const data = await apiFetch<CatalogResponse>("/api/catalog");
      setCatalogData(data);
    } catch (err) {
      const message =
        err instanceof ApiClientError
          ? err.message
          : translate(useAppStore.getState().lang, "loadFailed");
      setCatalogError(message);
    }
  }, [setCatalogData, setCatalogError, setCatalogLoading]);

  useEffect(() => {
    loadCatalog();
  }, [loadCatalog]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setDrawerOpen(false);
        setCheckoutOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [setDrawerOpen, setCheckoutOpen]);

  return (
    <CatalogRefreshContext.Provider value={loadCatalog}>
      <Header />
      <OfflineBanner />
      <main>{children}</main>
      <Footer />
      <div
        className={`scrim${drawerOpen || checkoutOpen ? " on" : ""}`}
        id="scrim"
        onClick={() => {
          setDrawerOpen(false);
          setCheckoutOpen(false);
        }}
      />
      <BasketDrawer />
      <CheckoutPanel />
      <Toast />
    </CatalogRefreshContext.Provider>
  );
}
