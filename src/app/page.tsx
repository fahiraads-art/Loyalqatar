"use client";

import React, { useContext } from "react";
import { CatalogRefreshContext } from "@/components/AppShell";
import { ShopView } from "@/components/ShopView";

export default function ShopPage() {
  const refreshCatalog = useContext(CatalogRefreshContext);
  return <ShopView onRetryCatalog={refreshCatalog} />;
}
