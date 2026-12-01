"use client";

import { usePathname, useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import { localizedName, translate } from "@/lib/i18n";
import { formatMoney, type BasketTotals } from "@/lib/pricing";
import { useBasket } from "@/lib/useBasket";
import { useAppStore } from "@/store/useAppStore";
import { EmptyState } from "./EmptyState";

export function BasketSummary({ totals }: { totals: BasketTotals }) {
  const lang = useAppStore((s) => s.lang);
  return (
    <div className="sum num">
      <div>
        <span>{translate(lang, "subtotal")}</span>
        <span>{formatMoney(totals.sub, lang)}</span>
      </div>
      <div>
        <span>{translate(lang, "delivery")}</span>
        {totals.fee === 0 ? (
          <span className="free">{translate(lang, "free")}</span>
        ) : (
          <span>{formatMoney(totals.fee, lang)}</span>
        )}
      </div>
      <div>
        <span>{translate(lang, "service")}</span>
        <span>{formatMoney(totals.svc, lang)}</span>
      </div>
      {totals.disc > 0 ? (
        <div>
          <span>{translate(lang, "discount")}</span>
          <span className="free">−{formatMoney(totals.disc, lang)}</span>
        </div>
      ) : null}
      <div className="tot">
        <span>{translate(lang, "total")}</span>
        <span>{formatMoney(totals.total, lang)}</span>
      </div>
    </div>
  );
}

export function BasketDrawer() {
  const router = useRouter();
  const pathname = usePathname();
  const lang = useAppStore((s) => s.lang);
  const drawerOpen = useAppStore((s) => s.drawerOpen);
  const promo = useAppStore((s) => s.promo);
  const stores = useAppStore((s) => s.stores);
  const products = useAppStore((s) => s.products);
  const setDrawerOpen = useAppStore((s) => s.setDrawerOpen);
  const setCheckoutOpen = useAppStore((s) => s.setCheckoutOpen);
  const addItem = useAppStore((s) => s.addItem);
  const decItem = useAppStore((s) => s.decItem);
  const applyPromo = useAppStore((s) => s.applyPromo);
  const showToastKey = useAppStore((s) => s.showToastKey);

  const { totals, cartCount } = useBasket();
  const [promoInput, setPromoInput] = useState(promo ? "LOYAL10" : "");
  const [promoError, setPromoError] = useState<string | null>(null);

  useEffect(() => {
    if (promo) {
      setPromoInput("LOYAL10");
      setPromoError(null);
    } else if (cartCount === 0) {
      setPromoInput("");
      setPromoError(null);
    }
  }, [promo, cartCount]);

  const storeMap = new Map(stores.map((s) => [s.id, s]));
  const prodMap = new Map(products.map((p) => [p.id, p]));

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const res = applyPromo(promoInput);
    if (res === "empty") {
      const msg = translate(lang, "promoEmpty");
      setPromoError(msg);
      showToastKey("promoEmpty", undefined, "error");
    } else if (res === "already") {
      const msg = translate(lang, "promoAlready");
      setPromoError(msg);
      showToastKey("promoAlready");
    } else if (res === "invalid") {
      const msg = translate(lang, "promoBad");
      setPromoError(msg);
      showToastKey("promoBad", undefined, "error");
    } else {
      setPromoError(null);
      showToastKey("promoApplied", undefined, "ok");
    }
  };

  const handleStartShopping = () => {
    setDrawerOpen(false);
    if (pathname !== "/") {
      router.push("/");
    }
  };

  const handleOpenCheckout = () => {
    if (cartCount === 0) {
      setDrawerOpen(false);
      showToastKey("cartEmptyRedirect", undefined, "error");
      if (pathname !== "/") router.push("/");
      return;
    }
    setDrawerOpen(false);
    setCheckoutOpen(true);
  };

  return (
    <aside
      className={`drawer${drawerOpen ? " on" : ""}`}
      id="drawer"
      aria-label={translate(lang, "yourBasket")}
      aria-hidden={!drawerOpen}
    >
      <div className="dh">
        <h2>{translate(lang, "yourBasket")}</h2>
        <button
          type="button"
          className="btn sm"
          onClick={() => setDrawerOpen(false)}
        >
          {translate(lang, "close")}
        </button>
      </div>

      {cartCount === 0 ? (
        <div className="db">
          <EmptyState
            icon="grocery"
            title={translate(lang, "emptyBasketTitle")}
            description={translate(lang, "emptyBasket")}
            actionLabel={translate(lang, "startShop")}
            onAction={handleStartShopping}
          />
        </div>
      ) : (
        <>
          <div className="db">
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
                          <b>{localizedName(p, lang)}</b>
                          <small className="num">
                            {formatMoney(p.price, lang)}
                          </small>
                        </div>
                        <span className="step">
                          <button
                            type="button"
                            onClick={() => decItem(i.pid)}
                            aria-label="−"
                          >
                            −
                          </button>
                          <span className="num">{i.q}</span>
                          <button
                            type="button"
                            onClick={() => addItem(i.pid)}
                            aria-label="+"
                          >
                            +
                          </button>
                        </span>
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>

          <div className="df">
            <form className="promo" onSubmit={handleApplyPromo} noValidate>
              <input
                type="text"
                id="promoIn"
                className={promoError ? "bad" : undefined}
                placeholder={translate(lang, "promo")}
                aria-label={translate(lang, "promo")}
                aria-invalid={Boolean(promoError)}
                aria-describedby={promoError ? "promo-err" : undefined}
                value={promoInput}
                onChange={(e) => {
                  setPromoInput(e.target.value);
                  if (promoError) setPromoError(null);
                }}
              />
              <button type="submit" className="btn">
                {translate(lang, "apply")}
              </button>
            </form>
            {promoError ? (
              <div id="promo-err" className="field-err" role="alert">
                {promoError}
              </div>
            ) : null}
            {promo ? (
              <div className="note" style={{ color: "var(--ok)" }}>
                {translate(lang, "promoOk")}
              </div>
            ) : null}

            <BasketSummary totals={totals} />

            {totals.gs.length > 1 ? (
              <div className="note">
                {translate(lang, "stores2", { n: totals.gs.length })}
              </div>
            ) : null}

            <button
              type="button"
              className="btn pri lg"
              onClick={handleOpenCheckout}
            >
              {translate(lang, "checkout")} · {formatMoney(totals.total, lang)}
            </button>
          </div>
        </>
      )}
    </aside>
  );
}
