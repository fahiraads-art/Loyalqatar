import { PROMO_CAP_QAR, PROMO_CODE, PROMO_RATE } from "./constants";

export interface PricedLineItem {
  productId: string;
  unitPrice: number;
  quantity: number;
}

export interface StoreOrderPricing {
  sub: number;
  fee: number;
  svc: number;
  disc: number;
  total: number;
}

export interface StoreBasketGroup {
  storeId: string;
  items: { pid: string; q: number }[];
  pr: StoreOrderPricing;
}

export interface BasketTotals {
  gs: StoreBasketGroup[];
  sub: number;
  fee: number;
  svc: number;
  disc: number;
  total: number;
}

export function calculateStoreOrderPricing(
  items: PricedLineItem[],
  zoneFee: number,
  freeOver: number,
  svcFee: number,
  promoApplied: boolean
): StoreOrderPricing {
  const sub = items.reduce((acc, item) => acc + item.unitPrice * item.quantity, 0);
  const fee = sub >= freeOver ? 0 : zoneFee;
  const disc = promoApplied ? Math.min(PROMO_CAP_QAR, sub * PROMO_RATE) : 0;
  const total = Math.max(0, sub + fee + svcFee - disc);
  return {
    sub: roundQar(sub),
    fee: roundQar(fee),
    svc: roundQar(svcFee),
    disc: roundQar(disc),
    total: roundQar(total),
  };
}

export function isValidPromoCode(code: string): boolean {
  return code.trim().toUpperCase() === PROMO_CODE;
}

export function calculateLoyalPoints(totalQar: number): number {
  return Math.max(0, Math.floor(totalQar / 10));
}

export function roundQar(value: number): number {
  return Math.round(value * 100) / 100;
}

export function formatMoney(value: number, lang: "en" | "ar"): string {
  return `${lang === "ar" ? "ر.ق " : "QAR "}${value.toFixed(2)}`;
}
