"use client";

import { usePathname, useRouter } from "next/navigation";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { ApiClientError, apiFetch } from "@/lib/api/client";
import { localizedName, translate, type TranslationKey } from "@/lib/i18n";
import { calculateLoyalPoints, formatMoney } from "@/lib/pricing";
import { buildDeliverySlots, isDeliverySlotExpired } from "@/lib/slots";
import { useBasket } from "@/lib/useBasket";
import { checkoutFormSchema } from "@/lib/validation/schemas";
import { useAppStore, type OrderDTO } from "@/store/useAppStore";
import { BasketSummary } from "./BasketDrawer";
import { PaymentComingSoon } from "./PaymentComingSoon";

type CheckoutField =
  | "customerName"
  | "phone"
  | "zoneId"
  | "deliverySlot"
  | "address"
  | "paymentMethod";

function resolveValidationMessage(
  lang: "en" | "ar",
  codeOrMessage: string
): string {
  const knownKeys: TranslationKey[] = [
    "errNameMin",
    "errPhoneInvalid",
    "errZoneRequired",
    "errAddrMin",
    "errSlotPassed",
    "errPayDisabled",
  ];
  if ((knownKeys as string[]).includes(codeOrMessage)) {
    return translate(lang, codeOrMessage as TranslationKey);
  }
  return codeOrMessage;
}

export function CheckoutPanel() {
  const router = useRouter();
  const pathname = usePathname();
  const lang = useAppStore((s) => s.lang);
  const checkoutOpen = useAppStore((s) => s.checkoutOpen);
  const zone = useAppStore((s) => s.zone);
  const zones = useAppStore((s) => s.zones);
  const stores = useAppStore((s) => s.stores);
  const products = useAppStore((s) => s.products);
  const cart = useAppStore((s) => s.cart);
  const promo = useAppStore((s) => s.promo);
  const pay = useAppStore((s) => s.pay);
  const settings = useAppStore((s) => s.settings);
  const paymentFlags = useAppStore((s) => s.paymentFlags);

  const setZone = useAppStore((s) => s.setZone);
  const setPay = useAppStore((s) => s.setPay);
  const setCheckoutOpen = useAppStore((s) => s.setCheckoutOpen);
  const clearCart = useAppStore((s) => s.clearCart);
  const setSelectedOrderId = useAppStore((s) => s.setSelectedOrderId);
  const showToast = useAppStore((s) => s.showToast);
  const showToastKey = useAppStore((s) => s.showToastKey);

  const { totals, cartCount, currentZoneFee } = useBasket();

  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [deliverySlot, setDeliverySlot] = useState("asap");
  const [errors, setErrors] = useState<Partial<Record<CheckoutField, string>>>({});
  const [submitting, setSubmitting] = useState(false);
  const [pricingSnapshot, setPricingSnapshot] = useState<{
    freeOver: number;
    svcFee: number;
    zoneFee: number;
  } | null>(null);
  const [recalcNotice, setRecalcNotice] = useState(false);

  const nameRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const zoneRef = useRef<HTMLSelectElement>(null);
  const whenRef = useRef<HTMLSelectElement>(null);
  const addrRef = useRef<HTMLInputElement>(null);

  const slots = useMemo(
    () => (checkoutOpen ? buildDeliverySlots() : []),
    [checkoutOpen]
  );

  const canPlaceOrder =
    paymentFlags.paymentsEnabled || paymentFlags.codEnabled;

  // Guard empty cart on checkout open & manage body scroll lock
  useEffect(() => {
    if (!checkoutOpen) {
      document.body.style.overflow = "";
      return;
    }

    if (cartCount === 0) {
      setCheckoutOpen(false);
      showToastKey("cartEmptyRedirect", undefined, "error");
      if (pathname !== "/") {
        router.push("/");
      }
      return;
    }

    document.body.style.overflow = "hidden";
    setErrors({});
    setRecalcNotice(false);
    setPricingSnapshot({
      freeOver: settings.freeOver,
      svcFee: settings.svcFee,
      zoneFee: currentZoneFee,
    });

    if (!paymentFlags.paymentsEnabled && paymentFlags.codEnabled) {
      setPay("cod");
    }

    return () => {
      document.body.style.overflow = "";
    };
  }, [checkoutOpen]); // eslint-disable-line react-hooks/exhaustive-deps

  // Detect live fee / threshold changes while checkout is open
  useEffect(() => {
    if (!checkoutOpen || !pricingSnapshot) return;
    if (
      pricingSnapshot.freeOver !== settings.freeOver ||
      pricingSnapshot.svcFee !== settings.svcFee ||
      pricingSnapshot.zoneFee !== currentZoneFee
    ) {
      setRecalcNotice(true);
    }
  }, [checkoutOpen, pricingSnapshot, settings.freeOver, settings.svcFee, currentZoneFee]);

  // Close checkout if cart becomes empty while open
  useEffect(() => {
    if (checkoutOpen && cartCount === 0) {
      setCheckoutOpen(false);
    }
  }, [checkoutOpen, cartCount, setCheckoutOpen]);

  const storeMap = useMemo(() => new Map(stores.map((s) => [s.id, s])), [stores]);
  const prodMap = useMemo(() => new Map(products.map((p) => [p.id, p])), [products]);

  const validateSingleField = (field: CheckoutField) => {
    const res = checkoutFormSchema.safeParse({
      customerName,
      phone,
      zoneId: zone,
      deliverySlot,
      address,
      notes,
      paymentMethod: pay,
    });

    if (res.success) {
      setErrors((prev) => {
        const copy = { ...prev };
        delete copy[field];
        return copy;
      });
      return;
    }

    const issue = res.error.issues.find((i) => i.path[0] === field);
    setErrors((prev) => {
      const copy = { ...prev };
      if (issue) {
        copy[field] = resolveValidationMessage(lang, issue.message);
      } else {
        delete copy[field];
      }
      return copy;
    });
  };

  const focusFirstInvalid = (errs: Partial<Record<CheckoutField, string>>) => {
    if (errs.customerName) nameRef.current?.focus();
    else if (errs.phone) phoneRef.current?.focus();
    else if (errs.zoneId) zoneRef.current?.focus();
    else if (errs.deliverySlot) whenRef.current?.focus();
    else if (errs.address) addrRef.current?.focus();
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (submitting) return;

    if (!canPlaceOrder) {
      showToastKey("errPayDisabled", undefined, "error");
      return;
    }

    if (cartCount === 0) {
      setCheckoutOpen(false);
      showToastKey("cartEmptyRedirect", undefined, "error");
      if (pathname !== "/") router.push("/");
      return;
    }

    const parsed = checkoutFormSchema.safeParse({
      customerName,
      phone,
      zoneId: zone,
      deliverySlot,
      address,
      notes,
      paymentMethod: pay,
    });

    if (!parsed.success) {
      const nextErrors: Partial<Record<CheckoutField, string>> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as CheckoutField | undefined;
        if (key && !nextErrors[key]) {
          nextErrors[key] = resolveValidationMessage(lang, issue.message);
        }
      }
      setErrors(nextErrors);
      focusFirstInvalid(nextErrors);
      showToastKey("fixFields", undefined, "error");
      return;
    }

    if (isDeliverySlotExpired(deliverySlot)) {
      const msg = translate(lang, "errSlotPassed");
      setErrors((prev) => ({ ...prev, deliverySlot: msg }));
      whenRef.current?.focus();
      showToast(msg, "error");
      return;
    }

    setErrors({});
    setSubmitting(true);

    try {
      const items = Object.entries(cart)
        .filter(([, q]) => q >= 1)
        .map(([productId, quantity]) => ({ productId, quantity }));

      const response = await apiFetch<{
        orders: OrderDTO[];
        recalculated?: boolean;
      }>("/api/orders", {
        method: "POST",
        body: {
          ...parsed.data,
          paymentMethod: pay,
          items,
          promoCode: promo ? "LOYAL10" : "",
          expectedFreeOver: pricingSnapshot?.freeOver ?? settings.freeOver,
          expectedSvcFee: pricingSnapshot?.svcFee ?? settings.svcFee,
          expectedZoneFee: pricingSnapshot?.zoneFee ?? currentZoneFee,
        },
      });

      const latestOrder = response.orders[0];
      if (latestOrder) {
        setSelectedOrderId(latestOrder.id);
      }

      clearCart();
      setCheckoutOpen(false);
      showToastKey(
        response.recalculated ? "pricingChangedNotice" : "placed",
        undefined,
        "ok"
      );
      router.push("/track");
    } catch (err) {
      if (err instanceof ApiClientError) {
        if (err.fields) {
          const mapped: Partial<Record<CheckoutField, string>> = {};
          for (const [k, v] of Object.entries(err.fields)) {
            mapped[k as CheckoutField] = resolveValidationMessage(lang, v);
          }
          setErrors(mapped);
          focusFirstInvalid(mapped);
        }
        showToast(err.message, "error");
      } else {
        showToastKey("errorTitle", undefined, "error");
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (!checkoutOpen) {
    return (
      <div
        className="panel"
        id="co"
        role="dialog"
        aria-modal="true"
        aria-label={translate(lang, "coT")}
      />
    );
  }

  const points = calculateLoyalPoints(totals.total);

  return (
    <div
      className="panel on"
      id="co"
      role="dialog"
      aria-modal="true"
      aria-label={translate(lang, "coT")}
    >
      <div className="sheet">
        <section>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 14,
            }}
          >
            <h2>{translate(lang, "coT")}</h2>
            <button
              type="button"
              className="btn sm"
              onClick={() => setCheckoutOpen(false)}
            >
              {translate(lang, "close")}
            </button>
          </div>

          {recalcNotice ? (
            <div className="notice-box" role="status">
              {translate(lang, "pricingChangedNotice")}
            </div>
          ) : null}

          <form id="coForm" noValidate onSubmit={handleSubmit}>
            <div className="lbl" style={{ marginBottom: 8 }}>
              {translate(lang, "contact")}
            </div>

            <div className="two">
              <div className="fld">
                <label htmlFor="fName">{translate(lang, "name")}</label>
                <input
                  ref={nameRef}
                  type="text"
                  id="fName"
                  autoComplete="name"
                  className={errors.customerName ? "bad" : undefined}
                  aria-invalid={Boolean(errors.customerName)}
                  aria-describedby={errors.customerName ? "err-fName" : undefined}
                  value={customerName}
                  onChange={(e) => {
                    setCustomerName(e.target.value);
                    if (errors.customerName) validateSingleField("customerName");
                  }}
                  onBlur={() => validateSingleField("customerName")}
                />
                {errors.customerName ? (
                  <span id="err-fName" className="field-err" role="alert">
                    {errors.customerName}
                  </span>
                ) : null}
              </div>

              <div className="fld">
                <label htmlFor="fPhone">{translate(lang, "phone")}</label>
                <div className="phone">
                  <span>+974</span>
                  <input
                    ref={phoneRef}
                    type="tel"
                    id="fPhone"
                    inputMode="numeric"
                    maxLength={8}
                    autoComplete="tel-national"
                    placeholder="5XXX XXXX"
                    className={errors.phone ? "bad" : undefined}
                    aria-invalid={Boolean(errors.phone)}
                    aria-describedby={errors.phone ? "err-fPhone" : undefined}
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      if (errors.phone) validateSingleField("phone");
                    }}
                    onBlur={() => validateSingleField("phone")}
                  />
                </div>
                {errors.phone ? (
                  <span id="err-fPhone" className="field-err" role="alert">
                    {errors.phone}
                  </span>
                ) : null}
              </div>
            </div>

            <div className="two">
              <div className="fld">
                <label htmlFor="fZone">{translate(lang, "zone")}</label>
                <select
                  ref={zoneRef}
                  className={`f${errors.zoneId ? " bad" : ""}`}
                  id="fZone"
                  aria-invalid={Boolean(errors.zoneId)}
                  aria-describedby={errors.zoneId ? "err-fZone" : undefined}
                  value={zone}
                  onChange={(e) => {
                    const nextZoneId = e.target.value;
                    setZone(nextZoneId);
                    const nextZone = zones.find((z) => z.id === nextZoneId);
                    if (
                      nextZone &&
                      pricingSnapshot &&
                      nextZone.fee !== pricingSnapshot.zoneFee
                    ) {
                      setPricingSnapshot((prev) =>
                        prev ? { ...prev, zoneFee: nextZone.fee } : prev
                      );
                    }
                    if (errors.zoneId) validateSingleField("zoneId");
                  }}
                  onBlur={() => validateSingleField("zoneId")}
                >
                  {zones.map((z) => (
                    <option key={z.id} value={z.id}>
                      {localizedName(z, lang)}
                    </option>
                  ))}
                </select>
                {errors.zoneId ? (
                  <span id="err-fZone" className="field-err" role="alert">
                    {errors.zoneId}
                  </span>
                ) : null}
              </div>

              <div className="fld">
                <label htmlFor="fWhen">{translate(lang, "when")}</label>
                <select
                  ref={whenRef}
                  className={`f${errors.deliverySlot ? " bad" : ""}`}
                  id="fWhen"
                  aria-invalid={Boolean(errors.deliverySlot)}
                  aria-describedby={errors.deliverySlot ? "err-fWhen" : undefined}
                  value={deliverySlot}
                  onChange={(e) => {
                    setDeliverySlot(e.target.value);
                    if (errors.deliverySlot) validateSingleField("deliverySlot");
                  }}
                  onBlur={() => validateSingleField("deliverySlot")}
                >
                  <option value="asap">{translate(lang, "asap")}</option>
                  {slots.map((s) => (
                    <option key={s.value} value={s.value} disabled={s.passed}>
                      {translate(lang, "slot", { t: s.timeRange })}
                    </option>
                  ))}
                </select>
                {errors.deliverySlot ? (
                  <span id="err-fWhen" className="field-err" role="alert">
                    {errors.deliverySlot}
                  </span>
                ) : null}
              </div>
            </div>

            <div className="fld">
              <label htmlFor="fAddr">{translate(lang, "street")}</label>
              <input
                ref={addrRef}
                type="text"
                id="fAddr"
                placeholder={translate(lang, "streetPh")}
                autoComplete="street-address"
                className={errors.address ? "bad" : undefined}
                aria-invalid={Boolean(errors.address)}
                aria-describedby={errors.address ? "err-fAddr" : undefined}
                value={address}
                onChange={(e) => {
                  setAddress(e.target.value);
                  if (errors.address) validateSingleField("address");
                }}
                onBlur={() => validateSingleField("address")}
              />
              {errors.address ? (
                <span id="err-fAddr" className="field-err" role="alert">
                  {errors.address}
                </span>
              ) : null}
            </div>

            <div className="fld">
              <label htmlFor="fNote">{translate(lang, "notes")}</label>
              <textarea
                id="fNote"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>

            <PaymentComingSoon
              selectedMethod={pay}
              onSelectMethod={setPay}
              errorMessage={errors.paymentMethod}
            />
          </form>
        </section>

        <section className="aside">
          <h3 style={{ marginBottom: 10 }}>{translate(lang, "yourBasket")}</h3>
          {totals.gs.map((g) => {
            const st = storeMap.get(g.storeId);
            return (
              <div key={g.storeId}>
                <div className="grp">{st ? localizedName(st, lang) : ""}</div>
                {g.items.map((i) => {
                  const p = prodMap.get(i.pid);
                  if (!p) return null;
                  return (
                    <div key={i.pid} className="line">
                      <div className="t">
                        <b>
                          {i.q} × {localizedName(p, lang)}
                        </b>
                      </div>
                      <span className="num">
                        {formatMoney(p.price * i.q, lang)}
                      </span>
                    </div>
                  );
                })}
              </div>
            );
          })}

          <div id="coSum" style={{ marginTop: 14 }}>
            <BasketSummary totals={totals} />
          </div>

          <div className="pts" style={{ margin: "14px 0" }} id="coPts">
            {translate(lang, "pts", { n: points })}
          </div>

          <button
            type="button"
            className="btn pri lg"
            id="placeBtn"
            disabled={!canPlaceOrder || submitting}
            onClick={() => handleSubmit()}
          >
            {!canPlaceOrder
              ? translate(lang, "placeOrderComingSoon")
              : submitting
                ? pay === "cod"
                  ? translate(lang, "placingOrder")
                  : translate(lang, "placing")
                : `${translate(lang, "placeOrder")} · ${formatMoney(totals.total, lang)}`}
          </button>
        </section>
      </div>
    </div>
  );
}
