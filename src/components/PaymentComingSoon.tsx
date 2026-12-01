"use client";

import React from "react";
import { translate } from "@/lib/i18n";
import { getPaymentProvider, type PaymentMethodId } from "@/lib/payments";
import { useAppStore } from "@/store/useAppStore";

interface PaymentComingSoonProps {
  selectedMethod: PaymentMethodId;
  onSelectMethod: (method: PaymentMethodId) => void;
  errorMessage?: string;
}

export function PaymentComingSoon({
  selectedMethod,
  onSelectMethod,
  errorMessage,
}: PaymentComingSoonProps) {
  const lang = useAppStore((s) => s.lang);
  const paymentFlags = useAppStore((s) => s.paymentFlags);
  const provider = getPaymentProvider();
  const methods = provider.listMethods(paymentFlags);

  return (
    <div>
      <div className="lbl" style={{ margin: "6px 0 8px" }}>
        {translate(lang, "payment")}
      </div>

      {!paymentFlags.paymentsEnabled ? (
        <div className="pay-banner" role="note">
          {translate(lang, "payBannerComingSoon")}
        </div>
      ) : null}

      <div
        className="pay"
        role="radiogroup"
        aria-label={translate(lang, "payment")}
        aria-describedby={errorMessage ? "err-paymentMethod" : undefined}
      >
        {methods.map((m) => {
          const isChecked = m.enabled && selectedMethod === m.id;
          return (
            <label
              key={m.id}
              className={`opt${m.enabled ? "" : " disabled"}`}
              aria-disabled={!m.enabled}
            >
              <input
                type="radio"
                name="pay"
                value={m.id}
                checked={isChecked}
                disabled={!m.enabled}
                aria-disabled={!m.enabled}
                onChange={() => {
                  if (m.enabled) onSelectMethod(m.id);
                }}
              />
              <span>
                <b>{translate(lang, m.id)}</b>
                <small>{translate(lang, `${m.id}D` as "codD" | "cardD" | "napsD" | "appleD")}</small>
              </span>
              <span className="pm-wrap">
                {m.comingSoon ? (
                  <span className="pm soon">{translate(lang, "comingSoon")}</span>
                ) : null}
                <span className="pm">{m.badge}</span>
              </span>
            </label>
          );
        })}
      </div>

      {errorMessage ? (
        <span id="err-paymentMethod" className="field-err" role="alert">
          {errorMessage}
        </span>
      ) : null}
    </div>
  );
}
