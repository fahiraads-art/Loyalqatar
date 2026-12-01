"use client";

import { create } from "zustand";
import { PROMO_CODE } from "@/lib/constants";
import type { Lang, TranslationKey } from "@/lib/i18n";
import { translate } from "@/lib/i18n";
import type { PaymentFlags } from "@/lib/config";
import type { PaymentMethodId } from "@/lib/payments";
import { safeStorageGet, safeStorageSet } from "@/lib/storage";

export interface CategoryDTO {
  id: string;
  en: string;
  ar: string;
}

export interface ZoneDTO {
  id: string;
  en: string;
  ar: string;
  fee: number;
  eta: number;
}

export interface StoreDTO {
  id: string;
  categoryId: string;
  en: string;
  ar: string;
  rating: number;
  eta: number;
}

export interface ProductDTO {
  id: string;
  storeId: string;
  en: string;
  ar: string;
  price: number;
}

export interface DriverDTO {
  id: string;
  name: string;
  vehicle: "bike" | "car";
  zoneId: string | null;
  offline: boolean;
  state: "free" | "busy" | "off";
}

export interface OrderItemDTO {
  id: string;
  productId: string;
  unitPrice: number;
  quantity: number;
  product: ProductDTO;
}

export interface OrderDTO {
  id: string;
  seq: number;
  storeId: string;
  zoneId: string;
  customerName: string;
  phone: string;
  address: string;
  notes: string;
  deliverySlot: string;
  paymentMethod: PaymentMethodId | null;
  paid: boolean;
  status: number; // 0..4
  isMine: boolean;
  driverId: string | null;
  onwayAt: string | null;
  lastStepAt: string;
  placedAt: string;
  subtotal: number;
  deliveryFee: number;
  serviceFee: number;
  discount: number;
  total: number;
  eta: number;
  promoCode: string | null;
  items: OrderItemDTO[];
}

export interface SettingsDTO {
  freeOver: number;
  svcFee: number;
  demoMode: boolean;
}

export interface ToastMessage {
  id: number;
  text: string;
  tone: "default" | "error" | "ok";
}

const STORAGE_KEYS = {
  lang: "loyal_qatar_lang_v1",
  zone: "loyal_qatar_zone_v1",
  cart: "loyal_qatar_cart_v1",
  promo: "loyal_qatar_promo_v1",
  selOrder: "loyal_qatar_sel_order_v1",
};

interface AppState {
  hydrated: boolean;
  lang: Lang;
  zone: string;
  cat: string;
  store: string | null;
  q: string;
  cart: Record<string, number>;
  promo: boolean;
  pay: PaymentMethodId;
  selectedOrderId: string | null;
  drawerOpen: boolean;
  checkoutOpen: boolean;
  toast: ToastMessage | null;
  paymentFlags: PaymentFlags;

  // Catalog & settings synced from API
  categories: CategoryDTO[];
  zones: ZoneDTO[];
  stores: StoreDTO[];
  products: ProductDTO[];
  settings: SettingsDTO;
  catalogLoaded: boolean;
  catalogLoading: boolean;
  catalogError: string | null;

  // Actions
  hydrateFromStorage: () => void;
  setPaymentFlags: (flags: PaymentFlags) => void;
  setCatalogData: (data: {
    categories: CategoryDTO[];
    zones: ZoneDTO[];
    stores: StoreDTO[];
    products: ProductDTO[];
    settings: SettingsDTO;
    paymentFlags?: PaymentFlags;
  }) => void;
  setCatalogLoading: (loading: boolean) => void;
  setCatalogError: (err: string | null) => void;

  setLang: (lang: Lang) => void;
  toggleLang: () => void;
  setZone: (zoneId: string) => void;
  setCat: (catId: string) => void;
  toggleStore: (storeId: string) => void;
  setQuery: (q: string) => void;
  resetFilters: () => void;

  addItem: (productId: string) => void;
  decItem: (productId: string) => void;
  clearCart: () => void;
  sanitizeCart: (validProductIds: Set<string>, validZoneIds: Set<string>) => void;

  applyPromo: (input: string) => "ok" | "empty" | "already" | "invalid";
  setPay: (method: PaymentMethodId) => void;
  setSelectedOrderId: (id: string | null) => void;
  setDrawerOpen: (open: boolean) => void;
  setCheckoutOpen: (open: boolean) => void;
  showToast: (text: string, tone?: "default" | "error" | "ok") => void;
  showToastKey: (
    key: TranslationKey,
    vars?: Record<string, string | number>,
    tone?: "default" | "error" | "ok"
  ) => void;
  clearToast: () => void;
}

function sanitizeStoredCart(raw: unknown): Record<string, number> {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const clean: Record<string, number> = {};
  for (const [pid, qty] of Object.entries(raw as Record<string, unknown>)) {
    if (typeof pid !== "string" || !pid) continue;
    const num = typeof qty === "number" ? Math.floor(qty) : Number(qty);
    if (Number.isFinite(num) && num >= 1) {
      clean[pid] = Math.min(99, num);
    }
  }
  return clean;
}

export const useAppStore = create<AppState>((set, get) => ({
  hydrated: false,
  lang: "en",
  zone: "westbay",
  cat: "all",
  store: null,
  q: "",
  cart: {},
  promo: false,
  pay: "cod",
  selectedOrderId: null,
  drawerOpen: false,
  checkoutOpen: false,
  toast: null,
  paymentFlags: { paymentsEnabled: false, codEnabled: false },

  categories: [],
  zones: [],
  stores: [],
  products: [],
  settings: { freeOver: 100, svcFee: 2, demoMode: true },
  catalogLoaded: false,
  catalogLoading: true,
  catalogError: null,

  hydrateFromStorage: () => {
    if (get().hydrated) return;
    const rawLang = safeStorageGet<string>(STORAGE_KEYS.lang, "en");
    const lang: Lang = rawLang === "ar" ? "ar" : "en";
    const rawZone = safeStorageGet<string>(STORAGE_KEYS.zone, "westbay");
    const zone = typeof rawZone === "string" && rawZone ? rawZone : "westbay";
    const rawCart = safeStorageGet<unknown>(STORAGE_KEYS.cart, {});
    const cart = sanitizeStoredCart(rawCart);
    const promo = safeStorageGet<boolean>(STORAGE_KEYS.promo, false) === true;
    const sel = safeStorageGet<string | null>(STORAGE_KEYS.selOrder, null);

    set({
      hydrated: true,
      lang,
      zone,
      cart,
      promo: Object.keys(cart).length > 0 ? promo : false,
      selectedOrderId: typeof sel === "string" ? sel : null,
    });
  },

  setPaymentFlags: (flags) => set({ paymentFlags: flags }),

  setCatalogData: (data) => {
    set({
      categories: data.categories,
      zones: data.zones,
      stores: data.stores,
      products: data.products,
      settings: data.settings,
      ...(data.paymentFlags ? { paymentFlags: data.paymentFlags } : {}),
      catalogLoaded: true,
      catalogLoading: false,
      catalogError: null,
    });
    const prodSet = new Set(data.products.map((p) => p.id));
    const zoneSet = new Set(data.zones.map((z) => z.id));
    get().sanitizeCart(prodSet, zoneSet);
  },

  setCatalogLoading: (loading) => set({ catalogLoading: loading }),
  setCatalogError: (err) => set({ catalogError: err, catalogLoading: false }),

  setLang: (lang) => {
    safeStorageSet(STORAGE_KEYS.lang, lang);
    set({ lang });
  },

  toggleLang: () => {
    const next: Lang = get().lang === "en" ? "ar" : "en";
    safeStorageSet(STORAGE_KEYS.lang, next);
    set({ lang: next });
  },

  setZone: (zoneId) => {
    safeStorageSet(STORAGE_KEYS.zone, zoneId);
    set({ zone: zoneId });
  },

  setCat: (catId) => set({ cat: catId, store: null }),

  toggleStore: (storeId) =>
    set((s) => ({ store: s.store === storeId ? null : storeId })),

  setQuery: (q) => set({ q }),

  resetFilters: () => set({ cat: "all", store: null, q: "" }),

  addItem: (productId) => {
    const { cart, lang } = get();
    const current = cart[productId] || 0;
    if (current >= 99) {
      get().showToast(
        lang === "ar" ? "الحد الأقصى للكمية 99." : "Maximum quantity is 99.",
        "error"
      );
      return;
    }
    const next = { ...cart, [productId]: current + 1 };
    safeStorageSet(STORAGE_KEYS.cart, next);
    set({ cart: next });
  },

  decItem: (productId) => {
    const { cart } = get();
    const current = cart[productId] || 0;
    const next = { ...cart };
    if (current <= 1) {
      delete next[productId];
    } else {
      next[productId] = current - 1;
    }
    const hasItems = Object.keys(next).length > 0;
    safeStorageSet(STORAGE_KEYS.cart, next);
    if (!hasItems) safeStorageSet(STORAGE_KEYS.promo, false);
    set({ cart: next, promo: hasItems ? get().promo : false });
  },

  clearCart: () => {
    safeStorageSet(STORAGE_KEYS.cart, {});
    safeStorageSet(STORAGE_KEYS.promo, false);
    set({ cart: {}, promo: false });
  },

  sanitizeCart: (validProductIds, validZoneIds) => {
    const { cart, zone, lang } = get();
    let cartChanged = false;
    const nextCart: Record<string, number> = {};

    for (const [pid, qty] of Object.entries(cart)) {
      if (!validProductIds.has(pid)) {
        cartChanged = true;
        continue;
      }
      if (!Number.isInteger(qty) || qty < 1 || qty > 99) {
        cartChanged = true;
        nextCart[pid] = Math.max(1, Math.min(99, Math.floor(qty || 1)));
      } else {
        nextCart[pid] = qty;
      }
    }

    if (cartChanged) {
      safeStorageSet(STORAGE_KEYS.cart, nextCart);
      const hasItems = Object.keys(nextCart).length > 0;
      if (!hasItems) safeStorageSet(STORAGE_KEYS.promo, false);
      set({ cart: nextCart, promo: hasItems ? get().promo : false });
      get().showToast(translate(lang, "cartRepaired"), "error");
    }

    if (validZoneIds.size > 0 && !validZoneIds.has(zone)) {
      const fallbackZone = validZoneIds.has("westbay")
        ? "westbay"
        : Array.from(validZoneIds)[0];
      safeStorageSet(STORAGE_KEYS.zone, fallbackZone);
      set({ zone: fallbackZone });
      get().showToast(translate(lang, "zoneInvalidFixed"), "error");
    }
  },

  applyPromo: (input) => {
    const normalized = input.trim().toUpperCase();
    if (!normalized) {
      return "empty";
    }
    if (normalized === PROMO_CODE) {
      if (get().promo) {
        return "already";
      }
      safeStorageSet(STORAGE_KEYS.promo, true);
      set({ promo: true });
      return "ok";
    }
    safeStorageSet(STORAGE_KEYS.promo, false);
    set({ promo: false });
    return "invalid";
  },

  setPay: (method) => set({ pay: method }),

  setSelectedOrderId: (id) => {
    safeStorageSet(STORAGE_KEYS.selOrder, id);
    set({ selectedOrderId: id });
  },

  setDrawerOpen: (open) => set({ drawerOpen: open }),
  setCheckoutOpen: (open) => set({ checkoutOpen: open }),

  showToast: (text, tone = "default") =>
    set({ toast: { id: Date.now() + Math.random(), text, tone } }),

  showToastKey: (key, vars, tone = "default") => {
    const lang = get().lang;
    set({
      toast: {
        id: Date.now() + Math.random(),
        text: translate(lang, key, vars),
        tone,
      },
    });
  },

  clearToast: () => set({ toast: null }),
}));
